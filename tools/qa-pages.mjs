import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5179;
const OUT_DIR = path.resolve('docs/qa/pages');

const MATRIX = [
  { name: 'desktop-1366-light', width: 1366, height: 800, theme: 'light', textSize: 100 },
  { name: 'desktop-1366-dark', width: 1366, height: 800, theme: 'dark', textSize: 100 },
  { name: 'mobile-390-light', width: 390, height: 844, theme: 'light', textSize: 100 },
  { name: 'mobile-390-dark-130', width: 390, height: 844, theme: 'dark', textSize: 130 },
  { name: 'mobile-360-light-130', width: 360, height: 800, theme: 'light', textSize: 130 },
  { name: 'mobile-360-dark-130', width: 360, height: 800, theme: 'dark', textSize: 130 },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function connectCdp(url) {
  const res = await fetch(`http://127.0.0.1:9229/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  const tab = await res.json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const errors = [];

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params?.exceptionDetails?.text || 'Runtime exception');
    } else if (msg.method === 'Log.entryAdded' && msg.params?.entry?.level === 'error') {
      errors.push(msg.params.entry.text);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  return { ws, send, errors, tabId: tab.id };
}

async function run() {
  const pages = process.argv.slice(2);
  if (pages.length === 0) {
    console.error('Usage: node tools/qa-pages.mjs <page1.html> [page2.html ...]');
    process.exit(1);
  }

  const server = await createServer({
    server: { host: '127.0.0.1', port: PORT, strictPort: true },
    logLevel: 'silent',
  });
  await server.listen();

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank',
  ]);
  await wait(1500);

  let failed = false;

  try {
    for (const pageFile of pages) {
      const slug = path.basename(pageFile, '.html');
      const pageOut = path.join(OUT_DIR, slug);
      fs.mkdirSync(pageOut, { recursive: true });

      const url = `http://127.0.0.1:${PORT}/${pageFile}`;
      const cdp = await connectCdp(url);
      await wait(1000);

      console.log(`\n=== QA: ${pageFile} ===`);

      for (const spec of MATRIX) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: spec.width,
          height: spec.height,
          deviceScaleFactor: 1,
          mobile: spec.width <= 480,
        });

        await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            localStorage.setItem('bp_lang', 'en');
            localStorage.setItem('bp_theme', '${spec.theme}');
            localStorage.setItem('bp_text_size', '${spec.textSize}');
            document.documentElement.lang = 'en';
            document.documentElement.setAttribute('data-theme', '${spec.theme}');
            document.documentElement.style.fontSize = '${spec.textSize}%';
            window.scrollTo(0, 0);
          })()`,
        });
        await wait(250);

        const check = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const docW = document.documentElement.scrollWidth;
            const winW = window.innerWidth;
            const main = document.querySelector('main');
            const h1 = document.querySelector('h1');
            const footer = document.querySelector('footer');
            return {
              overflowX: docW > winW,
              docW,
              winW,
              hasMain: Boolean(main && main.textContent.trim().length > 0),
              h1Text: h1 ? h1.textContent.trim() : '',
              hasFooter: Boolean(footer),
            };
          })()`,
        });

        const v = check.result.value;
        const status = !v.overflowX && v.hasMain && v.hasFooter && cdp.errors.length === 0 ? 'PASS' : 'FAIL';
        if (status === 'FAIL') failed = true;
        console.log(
          `  [${status}] ${spec.name} | scrollW=${v.docW}/${v.winW} | h1="${v.h1Text.slice(0, 32)}" | errors=${cdp.errors.length}`
        );
        if (cdp.errors.length > 0) {
          console.log('    Errors:', cdp.errors);
        }

        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        const buf = Buffer.from(shot.data, 'base64');
        const outWebp = path.join(pageOut, `${spec.name}.webp`);
        await sharp(buf).webp({ quality: 82 }).toFile(outWebp);
      }

      cdp.ws.close();
      await fetch(`http://127.0.0.1:9229/json/close/${cdp.tabId}`, { method: 'PUT' }).catch(() => {});
    }
  } finally {
    chrome.kill();
    await server.close();
  }

  if (failed) {
    console.error('\nQA FAILED for one or more checks.');
    process.exit(1);
  }
  console.log(`\nQA PASSED! Screenshots saved under ${OUT_DIR}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
