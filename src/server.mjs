// The local page: a library of the person's books and the sample, each one readable in the
// browser. A book served here reloads itself when its file changes, so an agent's edits show
// up while the person watches. Listens on 127.0.0.1 only.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { REPO, DEMO, home, listBooks, listDemos, resolveBook } from './store.mjs';
import { checkBook } from './check.mjs';
import { makePdf, findChrome } from './chrome.mjs';

export const PORT = 4754;
const NAME = 'digital-book-maker';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp4': 'video/mp4',
};

// Added only to the copy the browser receives. The file on disk is never changed.
const RELOAD = (kind, slug) => `<script>(function(){var s=null;setInterval(function(){fetch('/api/stamp?kind=${kind}&book=${slug}',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(s!==null&&j.stamp!==s){sessionStorage.setItem('bm-y',String(scrollY));location.reload()}s=j.stamp}).catch(function(){})},1500);var y=sessionStorage.getItem('bm-y');if(y){sessionStorage.removeItem('bm-y');addEventListener('load',function(){scrollTo(0,+y)})}})();</script>`;

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function rootFor(kind) {
  return kind === 'demo' ? DEMO : home();
}

function summary(b) {
  let check = null;
  try {
    const r = checkBook(b.dir);
    check = { ok: r.ok, errors: r.errors.length, warnings: r.warnings.length, chapters: r.chapters };
  } catch (e) {
    check = { ok: false, errors: 1, warnings: 0, chapters: 0, message: e.message };
  }
  const pdf = fs.existsSync(path.join(b.dir, `${b.slug}.pdf`));
  const base = b.kind === 'demo' ? `/demo/${b.slug}/` : `/books/${b.slug}/`;
  return {
    slug: b.slug, kind: b.kind, title: b.title, url: base, cover: b.cover ? base + b.cover : '',
    folder: path.relative(REPO, b.dir) || b.dir, pdf: pdf ? `${base}${b.slug}.pdf` : '', check,
  };
}

// Serves one file from inside a root folder, and nothing outside it.
function serveFile(res, root, rel, inject) {
  const base = path.resolve(root);
  let file = path.resolve(base, '.' + path.sep + rel);
  if (file !== base && !file.startsWith(base + path.sep)) return send(res, 403, { error: 'Outside the folder.' });
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, { error: 'Not found.' });
  const name = path.basename(file);
  if (name.startsWith('.') || /\.(env|md)$/i.test(name)) return send(res, 404, { error: 'Not found.' });
  const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
  let body = fs.readFileSync(file);
  if (inject && name === 'index.html') body = body.toString('utf8').replace(/<\/body>/i, `${inject}</body>`);
  return send(res, 200, body, type);
}

export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const parts = decodeURIComponent(url.pathname).split('/').filter(Boolean);

      if (url.pathname === '/api/ping') return send(res, 200, { name: NAME, repo: REPO, home: home() });
      if (url.pathname === '/api/books') {
        return send(res, 200, { books: listBooks().map(summary), demos: listDemos().map(summary), chrome: !!findChrome(), home: home() });
      }
      if (url.pathname === '/api/stamp') {
        const slug = url.searchParams.get('book') || '';
        const file = path.join(rootFor(url.searchParams.get('kind')), slug, 'index.html');
        if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(file)) return send(res, 404, { error: 'No such book.' });
        return send(res, 200, { stamp: fs.statSync(file).mtimeMs });
      }
      if (url.pathname === '/api/check') {
        const dir = resolveBook(url.searchParams.get('book'));
        return send(res, 200, checkBook(dir));
      }
      if (url.pathname === '/api/pdf' && req.method === 'POST') {
        const slug = url.searchParams.get('book') || '';
        const kind = url.searchParams.get('kind') === 'demo' ? 'demo' : 'book';
        const dir = path.join(rootFor(kind), slug);
        if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(path.join(dir, 'index.html'))) return send(res, 404, { error: 'No such book.' });
        const out = await makePdf(dir);
        const base = kind === 'demo' ? `/demo/${slug}/` : `/books/${slug}/`;
        return send(res, 200, { pdf: base + path.basename(out) });
      }

      if (parts[0] === 'books' && parts[1]) {
        if (!url.pathname.endsWith('/') && parts.length === 2) { res.writeHead(301, { location: url.pathname + '/' }); return res.end(); }
        return serveFile(res, home(), parts.slice(1).join('/'), parts.length === 2 ? RELOAD('book', parts[1]) : '');
      }
      if (parts[0] === 'demo' && parts[1]) {
        if (!url.pathname.endsWith('/') && parts.length === 2) { res.writeHead(301, { location: url.pathname + '/' }); return res.end(); }
        return serveFile(res, DEMO, parts.slice(1).join('/'), parts.length === 2 ? RELOAD('demo', parts[1]) : '');
      }
      if (parts[0] === 'assets') return serveFile(res, path.join(REPO, 'assets'), parts.slice(1).join('/'));
      if (parts.length === 0) return serveFile(res, path.join(REPO, 'web'), 'index.html');
      if (parts.length === 1 && parts[0] === 'ink.css') return serveFile(res, path.join(REPO, 'web'), 'ink.css');
      return send(res, 404, { error: 'Not found.' });
    } catch (e) {
      return send(res, 500, { error: e.message });
    }
  });
}

export function listen(port = PORT) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

// What answers on the port: 'same' (this folder's server), 'other' (anything else, including
// another copy of this project), or false (nothing).
export async function running(port = PORT) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/api/ping`, { signal: AbortSignal.timeout(1500) });
    const j = r.ok ? await r.json().catch(() => ({})) : {};
    return j.name === NAME && j.repo === REPO && j.home === home() ? 'same' : 'other';
  } catch {
    return false;
  }
}
