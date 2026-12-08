// The mechanical check. It reads a book's index.html and names what a string match can find:
// leftover placeholders, characters that break between computers, missing pictures, chapters
// without a figure, repeated figures, and the words in rules/anti-ai-writing.json.
// Errors stop a book from being finished. Warnings are for a person to read and decide.
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from './store.mjs';

export const FIGURES = ['statband', 'compare', 'spec', 'ladder', 'diagram', 'terminal', 'phone', 'device'];
const QUOTES = ['pull', 'witness'];

const lineOf = (html, index) => html.slice(0, index).split('\n').length;

function rules() {
  const data = JSON.parse(fs.readFileSync(path.join(REPO, 'rules', 'anti-ai-writing.json'), 'utf8'));
  return { words: data.words || [], phrases: data.phrases || [] };
}

// The text a reader sees, with its line numbers kept: tags, comments, scripts and styles
// become spaces of the same length, so an index still points at the right line.
function readerText(html) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  return html
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, blank)
    .replace(/<[^>]+>/g, blank)
    .replace(/&(rsquo|lsquo|#39|apos);/g, (m) => "'".padEnd(m.length))
    .replace(/&[a-z]+;|&#\d+;/gi, (m) => ' '.repeat(m.length));
}

function classesIn(chunk) {
  const found = [];
  for (const m of chunk.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) found.push(c);
  return found;
}

export function checkHtml(html, dir) {
  const errors = [];
  const warnings = [];
  const err = (line, rule, message) => errors.push({ line, rule, message });
  const warn = (line, rule, message) => warnings.push({ line, rule, message });

  // Placeholders the template ships with.
  for (const m of html.matchAll(/\{\{[A-Z0-9_]+\}\}/g)) {
    err(lineOf(html, m.index), 'placeholder', `${m[0]} is still in the book. Replace it, or delete its element.`);
  }

  // Raw characters outside ASCII. Dashes get their own message.
  for (const m of html.matchAll(/[^\x00-\x7f]/gu)) {
    const ch = m[0];
    const line = lineOf(html, m.index);
    if (ch === '—' || ch === '–') err(line, 'dash', 'A raw dash. Use a period, a comma, a colon or parentheses.');
    else err(line, 'ascii', `The raw character U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}. Write it as an HTML entity, such as &rsquo; or &middot;.`);
  }

  // Em dashes written as entities inside paragraphs. The title and sign-off may keep theirs.
  for (const p of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
    if (/class="mono"/.test(p[0]) && /^\s*&mdash;/.test(p[1])) continue;
    for (const d of p[1].matchAll(/&mdash;|&#8212;|&ndash;|&#8211;/g)) {
      err(lineOf(html, p.index + p[0].indexOf(p[1]) + d.index), 'dash', 'A dash in the prose. Use a period, a comma, a colon or parentheses.');
    }
  }

  // Pictures and local links.
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const alt = m[0].match(/\balt="([^"]*)"/);
    if (!alt || !alt[1].trim()) err(lineOf(html, m.index), 'alt', 'A picture with no alt text. Describe what it shows.');
  }
  if (dir) {
    const seen = new Set();
    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      const ref = m[1].split(/[?#]/)[0];
      if (!ref || /^(?:[a-z]+:|\/\/|#|\{\{)/i.test(m[1]) || seen.has(ref)) continue;
      seen.add(ref);
      const file = path.resolve(dir, decodeURIComponent(ref));
      if (!file.startsWith(path.resolve(dir) + path.sep) && file !== path.resolve(dir)) {
        err(lineOf(html, m.index), 'outside', `${ref} points outside the book's folder, so it breaks once the book is online.`);
      } else if (!fs.existsSync(file)) {
        err(lineOf(html, m.index), 'missing', `${ref} does not exist in the book's folder.`);
      }
    }
  }

  // Buttons that go nowhere.
  for (const m of html.matchAll(/<a\b[^>]*class="(?:btn-primary|dl)"[^>]*>/g)) {
    const href = (m[0].match(/\bhref="([^"]*)"/) || [])[1];
    if (!href || href === '#') err(lineOf(html, m.index), 'button', 'A call to action button with no link. Give it the exact address.');
  }

  // Chapters: each section with a chapter opening.
  const sections = [...html.matchAll(/<section\b[\s\S]*?<\/section>/g)];
  const chapters = sections.filter((s) => /class="chap-open"/.test(s[0]));
  let previous = null;
  for (const [i, s] of chapters.entries()) {
    const line = lineOf(html, s.index);
    const label = `Chapter ${i + 1}`;
    const classes = classesIn(s[0]);
    const figure = FIGURES.find((f) => classes.includes(f));
    const quote = QUOTES.find((q) => classes.includes(q));
    if (!figure && !quote) err(line, 'figure', `${label} has no figure. Add one from guide/components.md.`);
    else if (!figure) warn(line, 'figure', `${label} has only a quote for a figure. A diagram, comparison or list shows more.`);
    if (figure && figure === previous) warn(line, 'repeat', `${label} uses a ${figure} figure, like the chapter before it. Vary them.`);
    previous = figure || null;
    const prose = s[0].match(/<div class="prose">[\s\S]*?<\/div>/g) || [];
    if (!prose.length) err(line, 'prose', `${label} has no prose around its figure.`);
  }
  if (chapters.length && (chapters.length < 4 || chapters.length > 14)) {
    warn(1, 'length', `${chapters.length} chapters. Six to twelve reads best.`);
  }
  const tocRows = (html.match(/class="toc-row"/g) || []).length;
  if (tocRows && chapters.length && tocRows !== chapters.length) {
    warn(lineOf(html, html.indexOf('class="toc-list"')), 'contents', `The contents list ${tocRows} chapters and the book has ${chapters.length}.`);
  }

  // Wording.
  const text = readerText(html);
  const lower = text.toLowerCase();
  const { words, phrases } = rules();
  for (const w of words) {
    const re = new RegExp(`(^|[^a-z0-9])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^a-z0-9])`, 'g');
    for (const m of lower.matchAll(re)) warn(lineOf(html, m.index + m[1].length), 'wording', `"${m[2]}" reads as machine writing. See rules/anti-ai-writing.md.`);
  }
  for (const ph of phrases) {
    let at = lower.indexOf(ph);
    while (at !== -1) {
      warn(lineOf(html, at), 'wording', `"${ph}" reads as machine writing. See rules/anti-ai-writing.md.`);
      at = lower.indexOf(ph, at + ph.length);
    }
  }
  for (const m of text.matchAll(/!(?=\s|$)/g)) warn(lineOf(html, m.index), 'wording', 'An exclamation mark. Remove it.');
  for (const m of text.matchAll(/\[FILL IN[^\]]*\]/g)) warn(lineOf(html, m.index), 'fill-in', `${m[0]} is waiting for a fact from the person.`);

  errors.sort((a, b) => a.line - b.line);
  warnings.sort((a, b) => a.line - b.line);
  return { ok: errors.length === 0, chapters: chapters.length, errors, warnings };
}

export function checkBook(dir) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  return checkHtml(html, dir);
}
