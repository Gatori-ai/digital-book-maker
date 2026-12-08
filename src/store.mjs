// Where books live, and every read and write of them.
// A book is a folder holding index.html and an assets/ folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TEMPLATE = path.join(REPO, 'template', 'book.html');
export const DEMO = path.join(REPO, 'demo');

// BOOK_HOME moves the books folder, so tests and trials never touch a person's books.
export const home = () => path.resolve(process.env.BOOK_HOME || path.join(REPO, 'books'));

export const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;

export function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

const isBook = (dir) => fs.existsSync(path.join(dir, 'index.html'));

function listIn(root, kind) {
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && SLUG.test(d.name) && isBook(path.join(root, d.name)))
    .map((d) => describe(path.join(root, d.name), kind))
    .sort((a, b) => b.changed - a.changed);
}

export function listBooks() {
  return listIn(home(), 'book');
}

export function listDemos() {
  return listIn(DEMO, 'demo');
}

// Finds a book by its folder name among the person's books, then the samples,
// or takes a path to any folder (or index.html) directly.
export function resolveBook(ref) {
  if (!ref) throw new Error('Name the book: its folder name in books/, or a path to its folder.');
  for (const root of [home(), DEMO]) {
    const dir = path.join(root, ref);
    if (SLUG.test(ref) && isBook(dir)) return dir;
  }
  const given = path.resolve(ref);
  const dir = path.basename(given) === 'index.html' ? path.dirname(given) : given;
  if (isBook(dir)) return dir;
  throw new Error(`No book called "${ref}". Run "node bin/book.mjs list" to see the books.`);
}

const decode = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&(rsquo|lsquo|#39|apos);/g, "'")
    .replace(/&(rdquo|ldquo|quot);/g, '"')
    .replace(/&mdash;/g, ' - ')
    .replace(/&middot;/g, '-')
    .replace(/&[a-z]+;|&#\d+;/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function describe(dir, kind = 'book') {
  const file = path.join(dir, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const h1 = html.match(/<header class="cover"[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/);
  const title = h1 ? decode(h1[1]) : decode((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  const cover = ['cover.webp', 'cover.jpg', 'cover.png', 'ch01.webp', 'ch01.jpg', 'ch01.png', 'ch00.webp', 'ch00.jpg', 'ch00.png'].find((f) =>
    fs.existsSync(path.join(dir, 'assets', f)),
  );
  return {
    slug: path.basename(dir),
    kind,
    dir,
    title: title || path.basename(dir),
    cover: cover ? `assets/${cover}` : '',
    changed: fs.statSync(file).mtimeMs,
  };
}

// Copies the template into books/<slug>/ and fills the few things known at the start.
export function createBook({ slug, title, author } = {}) {
  const name = slug || slugify(title || '');
  if (!name || !SLUG.test(name)) {
    throw new Error('Give the book a folder name of lowercase letters, numbers and hyphens, or a --title to make one from.');
  }
  const dir = path.join(home(), name);
  if (fs.existsSync(dir)) throw new Error(`books/${name} already exists. Pick another name or edit that book.`);
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  let html = fs.readFileSync(TEMPLATE, 'utf8');
  const ascii = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/[\u0080-\u{10FFFF}]/gu, (ch) => `&#${ch.codePointAt(0)};`);
  if (title) html = html.split('{{BOOK_TITLE}}').join(ascii(title));
  if (author) {
    html = html.split('{{AUTHOR}}').join(ascii(author));
    html = html.split('{{INITIAL}}').join(ascii(author.trim()[0].toUpperCase()));
    html = html.split('{{AUTHOR_FIRST}}').join(ascii(author.trim().split(/\s+/)[0]));
  }
  html = html.split('{{YEAR}}').join(String(new Date().getFullYear()));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return dir;
}
