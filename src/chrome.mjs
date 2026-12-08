// The PDF and the cover picture are made by the Chrome (or Edge, Brave, Chromium) already on
// the computer, run hidden. No browser is downloaded and no package is installed.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CANDIDATES = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    path.join(os.homedir(), 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
  ],
  win32: [
    // Chrome installed for one user lands in the user's own app data folder.
    path.join(process.env.LOCALAPPDATA || 'C:\\', 'Google\\Chrome\\Application\\chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
  ],
  linux: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'],
};

export function findChrome() {
  if (process.env.CHROME_PATH) return fs.existsSync(process.env.CHROME_PATH) ? process.env.CHROME_PATH : null;
  for (const c of CANDIDATES[process.platform] || CANDIDATES.linux) {
    if (path.isAbsolute(c)) {
      if (fs.existsSync(c)) return c;
    } else {
      const r = spawnSync('which', [c], { encoding: 'utf8' });
      if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
    }
  }
  return null;
}

function run(bin, args) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'book-chrome-'));
  return new Promise((resolve, reject) => {
    const child = spawn(
      bin,
      ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
        `--user-data-dir=${profile}`, '--virtual-time-budget=8000', ...args],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    let err = '';
    const done = (fn) => {
      clearTimeout(timer);
      fs.rmSync(profile, { recursive: true, force: true });
      fn();
    };
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      done(() => reject(new Error('The browser took more than two minutes.')));
    }, 120_000);
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => done(() => reject(new Error(`Could not start the browser: ${e.message}`))));
    child.on('close', (code) =>
      done(() => (code === 0 ? resolve() : reject(new Error(`The browser exited with code ${code}: ${err.trim().slice(-300)}`)))),
    );
  });
}

function need() {
  const bin = findChrome();
  if (!bin) throw new Error('No Chrome, Edge, Brave or Chromium was found. Install one, or set CHROME_PATH to its program file.');
  return bin;
}

// The book's own print styles start each chapter on a new page.
export async function makePdf(dir) {
  const out = path.join(dir, `${path.basename(dir)}.pdf`);
  await run(need(), ['--no-pdf-header-footer', '--print-to-pdf-no-header', `--print-to-pdf=${out}`, pathToFileURL(path.join(dir, 'index.html')).href]);
  if (!fs.existsSync(out) || fs.statSync(out).size < 1000) throw new Error('The browser finished but wrote no PDF.');
  return out;
}

// A picture of the book's first screen, for a person or an agent to look at. It is saved
// outside the book's folder, so it never goes online with the book.
export async function makeShot(dir, { width = 1280, height = 900, out } = {}) {
  const file = out || path.join(os.tmpdir(), `${path.basename(dir)}-preview.png`);
  await run(need(), [`--window-size=${width},${height}`, '--force-device-scale-factor=1', `--screenshot=${file}`, pathToFileURL(path.join(dir, 'index.html')).href]);
  return file;
}
