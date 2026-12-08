import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'book-test-'));
process.env.BOOK_HOME = scratch;

const { REPO, DEMO, createBook, listBooks, listDemos, resolveBook, slugify } = await import('../src/store.mjs');
const { checkHtml, checkBook } = await import('../src/check.mjs');
const { listen } = await import('../src/server.mjs');

const chapter = (figure, n = 1) => `<section class="band"><div class="wrap"><div class="chap-open"><h1 class="chap-title">Chapter ${n}</h1></div></div>
<div class="wrap"><div class="prose"><p class="lead-cap">Some prose for chapter ${n}.</p></div></div>
${figure ? `<div class="${figure}">figure</div>` : ''}</section>`;
const page = (...chapters) => `<!DOCTYPE html><html><head><title>T</title></head><body>${chapters.join('\n')}</body></html>`;

test('slugify makes a folder name', () => {
  assert.equal(slugify('The First Ten Breaths!'), 'the-first-ten-breaths');
  assert.equal(slugify('Café & Calm'), 'cafe-and-calm');
});

test('new copies the template and fills what it knows', () => {
  const dir = createBook({ title: 'A Podcast Launch Guide', author: 'Sam Rivera' });
  assert.equal(path.basename(dir), 'a-podcast-launch-guide');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.match(html, /<title>A Podcast Launch Guide &middot; Sam Rivera<\/title>/);
  assert.ok(fs.existsSync(path.join(dir, 'assets')));
  assert.throws(() => createBook({ title: 'A Podcast Launch Guide' }), /already exists/);
  assert.throws(() => createBook({ slug: 'Bad Name' }), /folder name/);
});

test('a fresh template is not finished: placeholders and missing pictures', () => {
  const dir = createBook({ slug: 'fresh' });
  const r = checkBook(dir);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.rule === 'placeholder'));
  assert.ok(r.errors.some((e) => e.rule === 'missing' && /ch01\.webp/.test(e.message)));
});

test('the sample book passes the check with nothing to fix', () => {
  const r = checkBook(path.join(DEMO, 'the-first-ten-breaths'));
  assert.deepEqual(r.errors, []);
  assert.equal(r.chapters, 7);
});

test('raw characters and dashes are errors with line numbers', () => {
  const r = checkHtml(page(chapter('spec')).replace('Some prose', 'Some — prose\n’quoted'), null);
  assert.ok(r.errors.some((e) => e.rule === 'dash'));
  const ascii = r.errors.find((e) => e.rule === 'ascii');
  assert.ok(ascii && ascii.message.includes('U+2019'));
  const entity = checkHtml(page(chapter('spec')).replace('Some prose', 'Some &mdash; prose'), null);
  assert.ok(entity.errors.some((e) => e.rule === 'dash'));
});

test('chapters need a figure, and figures should vary', () => {
  const none = checkHtml(page(chapter('')), null);
  assert.ok(none.errors.some((e) => e.rule === 'figure'));
  const quote = checkHtml(page(chapter('pull')), null);
  assert.ok(quote.ok);
  assert.ok(quote.warnings.some((w) => w.rule === 'figure'));
  const twice = checkHtml(page(chapter('spec', 1), chapter('spec', 2)), null);
  assert.ok(twice.warnings.some((w) => w.rule === 'repeat'));
  const varied = checkHtml(page(chapter('spec', 1), chapter('diagram', 2), chapter('spec', 3)), null);
  assert.ok(!varied.warnings.some((w) => w.rule === 'repeat'));
});

test('missing alt text, empty buttons and links outside the folder', () => {
  const dir = fs.mkdtempSync(path.join(scratch, 'x-'));
  const html = page(chapter('spec')).replace('<body>', '<body><img src="assets/a.webp"><a class="btn-primary" href="#">Go</a><img src="../secret.png" alt="x">');
  const r = checkHtml(html, dir);
  assert.ok(r.errors.some((e) => e.rule === 'alt'));
  assert.ok(r.errors.some((e) => e.rule === 'button'));
  assert.ok(r.errors.some((e) => e.rule === 'missing'));
  assert.ok(r.errors.some((e) => e.rule === 'outside'));
});

test('wording from rules/anti-ai-writing.json is flagged, markup is ignored', () => {
  const r = checkHtml(page(chapter('spec')).replace('Some prose', 'We delve into it. Great!'), null);
  assert.ok(r.warnings.some((w) => w.rule === 'wording' && /delve/.test(w.message)));
  assert.ok(r.warnings.some((w) => /exclamation/.test(w.message)));
  const css = checkHtml(page(chapter('spec')).replace('<head>', '<head><style>.robust{color:red !important}</style>'), null);
  assert.ok(!css.warnings.some((w) => w.rule === 'wording'));
});

test('books and the sample are listed and found by name', () => {
  assert.ok(listBooks().some((b) => b.slug === 'a-podcast-launch-guide'));
  assert.ok(listDemos().some((b) => b.slug === 'the-first-ten-breaths' && b.cover === 'assets/ch01.webp'));
  assert.equal(resolveBook('the-first-ten-breaths'), path.join(DEMO, 'the-first-ten-breaths'));
  assert.throws(() => resolveBook('nope-not-here'), /No book called/);
});

test('the server lists books, serves them with reload, and stays inside its folders', async () => {
  const server = await listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const list = await (await fetch(`${base}/api/books`)).json();
    assert.ok(list.demos.some((d) => d.slug === 'the-first-ten-breaths' && d.check.ok));
    assert.ok(list.books.some((b) => b.slug === 'fresh' && !b.check.ok));
    const book = await fetch(`${base}/demo/the-first-ten-breaths/`);
    assert.equal(book.status, 200);
    assert.match(await book.text(), /api\/stamp\?kind=demo&book=the-first-ten-breaths/);
    const img = await fetch(`${base}/demo/the-first-ten-breaths/assets/ch01.webp`);
    assert.equal(img.headers.get('content-type'), 'image/webp');
    const stamp = await (await fetch(`${base}/api/stamp?kind=book&book=fresh`)).json();
    assert.ok(stamp.stamp > 0);
    assert.notEqual((await fetch(`${base}/books/fresh/..%2F..%2Fpackage.json`)).status, 200);
    assert.equal((await fetch(`${base}/books/..%2F..%2Fetc/passwd`)).status === 200, false);
    assert.equal((await fetch(`${base}/`)).status, 200);
    assert.equal((await (await fetch(`${base}/api/ping`)).json()).name, 'digital-book-maker');
  } finally {
    server.close();
  }
});

test('the command line runs', () => {
  const run = (...a) => spawnSync(process.execPath, [path.join(REPO, 'bin', 'book.mjs'), ...a], { encoding: 'utf8', env: { ...process.env, BOOK_HOME: scratch } });
  assert.match(run('help').stdout, /Digital Book Maker/);
  const ok = run('check', 'the-first-ten-breaths');
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /Clean|Nothing to fix/);
  assert.equal(run('check', 'fresh').status, 1);
  const status = JSON.parse(run('status').stdout);
  assert.ok(status.books.some((b) => b.slug === 'the-first-ten-breaths' && b.kind === 'demo'));
  assert.equal(run('nonsense').status, 1);
});

test('shipped files are ASCII', () => {
  for (const f of ['template/book.html', 'web/index.html', 'demo/the-first-ten-breaths/index.html']) {
    assert.ok(!/[^\x00-\x7f]/.test(fs.readFileSync(path.join(REPO, f), 'utf8')), `${f} has a non-ASCII character`);
  }
});
