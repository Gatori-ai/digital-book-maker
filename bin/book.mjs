#!/usr/bin/env node
// Digital Book Maker: the command line. One case per command.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { REPO, home, listBooks, listDemos, resolveBook, createBook } from '../src/store.mjs';
import { checkBook } from '../src/check.mjs';
import { makePdf, makeShot, findChrome } from '../src/chrome.mjs';
import { PORT, listen, running } from '../src/server.mjs';

const HELP = `Digital Book Maker

  node bin/book.mjs serve [--open] [--port 4754]   the local page: your books and the sample
  node bin/book.mjs new <name> [--title "..."] [--author "..."]
                                                   start a book in books/<name>/ from the template
  node bin/book.mjs list                           every book, with its check result
  node bin/book.mjs status                         the same, as JSON, for an agent
  node bin/book.mjs check <book>                   what to fix before the book is finished
  node bin/book.mjs pdf <book>                     print the book to <book>/<name>.pdf
  node bin/book.mjs shot <book>                    a picture of the book's first screen (saved outside the book)

<book> is a folder name in books/ (or the sample, the-first-twenty-bowls), or a path to a book's folder.
Your books live in books/, which git ignores. Set BOOK_HOME to keep them somewhere else.`;

function flags(args) {
  const out = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else out[key] = args[++i];
    } else out._.push(a);
  }
  return out;
}

function openUrl(url) {
  const cmd = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try {
    spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref();
  } catch {
    // The address is printed either way.
  }
}

function report(dir) {
  const r = checkBook(dir);
  const rel = path.relative(process.cwd(), path.join(dir, 'index.html')) || path.join(dir, 'index.html');
  for (const e of r.errors) console.log(`  fix   ${rel}:${e.line}  ${e.message}`);
  for (const w of r.warnings) console.log(`  read  ${rel}:${w.line}  ${w.message}`);
  if (r.ok && !r.warnings.length) console.log(`  Clean. ${r.chapters} chapters, nothing to fix.`);
  else if (r.ok) console.log(`  Nothing to fix. ${r.warnings.length} notes to read. ${r.chapters} chapters.`);
  else console.log(`  ${r.errors.length} to fix, ${r.warnings.length} notes to read. ${r.chapters} chapters.`);
  return r;
}

const [cmd, ...rest] = process.argv.slice(2);
const f = flags(rest);

try {
  switch (cmd) {
    case 'serve': {
      // Another program, or another copy of this folder, may hold the port: take the next free one.
      let port = Number(f.port) || PORT;
      let state = await running(port);
      for (let i = 0; state === 'other' && i < 20; i++) state = await running(++port);
      const url = `http://localhost:${port}/`;
      if (state === 'same') {
        console.log(`Digital Book Maker is already running at ${url}`);
        if (f.open) openUrl(url);
        break;
      }
      await listen(port);
      console.log(`Digital Book Maker is running at ${url}\nYour books: ${home()}\nThe page works while this process runs. Press Ctrl+C to stop it.`);
      if (f.open) openUrl(url);
      break;
    }
    case 'new': {
      const dir = createBook({ slug: f._[0], title: typeof f.title === 'string' ? f.title : '', author: typeof f.author === 'string' ? f.author : '' });
      console.log(`Started ${path.relative(REPO, dir) || dir}/index.html from the template.\nPictures go in ${path.join(path.relative(REPO, dir) || dir, 'assets')}/. Run "node bin/book.mjs check ${path.basename(dir)}" as you write.`);
      break;
    }
    case 'list': {
      const books = listBooks();
      if (!books.length) console.log('No books yet. Start one with: node bin/book.mjs new <name> --title "..."');
      for (const b of books) {
        const r = checkBook(b.dir);
        console.log(`${b.slug}  ${b.title}  (${r.chapters} chapters, ${r.ok ? 'nothing to fix' : `${r.errors.length} to fix`})`);
      }
      for (const b of listDemos()) console.log(`${b.slug}  ${b.title}  (the sample)`);
      break;
    }
    case 'status': {
      const all = [...listBooks(), ...listDemos()].map((b) => {
        const r = checkBook(b.dir);
        return { slug: b.slug, kind: b.kind, title: b.title, folder: b.dir, chapters: r.chapters, ok: r.ok, errors: r.errors.length, warnings: r.warnings.length };
      });
      console.log(JSON.stringify({ home: home(), chrome: !!findChrome(), books: all }, null, 2));
      break;
    }
    case 'check': {
      const r = report(resolveBook(f._[0]));
      process.exitCode = r.ok ? 0 : 1;
      break;
    }
    case 'pdf': {
      const out = await makePdf(resolveBook(f._[0]));
      console.log(`Saved ${out}`);
      break;
    }
    case 'shot': {
      const out = await makeShot(resolveBook(f._[0]));
      console.log(`Saved ${out}`);
      break;
    }
    case undefined:
    case 'help':
    case '--help':
    case '-h':
      console.log(HELP);
      break;
    default:
      console.log(`There is no "${cmd}" command.\n\n${HELP}`);
      process.exitCode = 1;
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
