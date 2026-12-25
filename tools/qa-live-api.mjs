import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5182;
const OUT_DIR = path.resolve('docs/qa/live');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const server = await createServer({
    server: { host: '127.0.0.1', port: PORT, strictPort: true },
    logLevel: 'silent',
  });
  await server.listen();

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9232',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank',
  ]);
  await wait(1500);

  let failed = false;
  try {
    for (const page of ['district-map.html', 'near-you.html', 'hospital.html']) {
      const res = await fetch(`http://127.0.0.1:9232/json/new?${encodeURIComponent(`http://127.0.0.1:${PORT}/${page}`)}`, {
        method: 'PUT',
      });
      const tab = await res.json();
      const ws = new WebSocket(tab.webSocketDebuggerUrl);
      await new Promise((ok, bad) => {
        ws.addEventListener('open', ok, { once: true });
        ws.addEventListener('error', bad, { once: true });
      });

      let id = 1;
      const pending = new Map();
      const errors = [];
      ws.addEventListener('message', (ev) => {
        const m = JSON.parse(ev.data);
        if (m.id && pending.has(m.id)) {
          const p = pending.get(m.id);
          pending.delete(m.id);
          if (m.error) p.reject(new Error(m.error.message));
          else p.resolve(m.result);
        } else if (m.method === 'Runtime.exceptionThrown') {
          errors.push(m.params?.exceptionDetails?.text || 'Runtime exception');
        } else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') {
          errors.push(m.params.entry.text);
        }
      });

      const send = (method, params = {}) =>
        new Promise((resolve, reject) => {
          const n = id++;
          pending.set(n, { resolve, reject });
          ws.send(JSON.stringify({ id: n, method, params }));
        });

      await send('Page.enable');
      await send('Runtime.enable');
      await send('Log.enable');
      await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

      // Wait until all [role="status"] loading placeholders finish (up to 25s)
      await wait(1200);
      for (let i = 0; i < 48; i++) {
        const st = await send('Runtime.evaluate', {
          returnByValue: true,
          expression: 'document.querySelectorAll("[role=status]").length',
        });
        if (st.result.value === 0) break;
        await wait(500);
      }

      const info = await send('Runtime.evaluate', {
        returnByValue: true,
        expression: `({
          lead: document.querySelector(".bp-hero__lead")?.textContent?.trim() || "",
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
          cardTitles: Array.from(document.querySelectorAll(".bp-card__title")).map(e => e.textContent.trim()).slice(0, 10),
          emptyTitles: Array.from(document.querySelectorAll(".bp-empty__title")).map(e => e.textContent.trim()),
        })`,
      });

      if (errors.length > 0 || info.result.value.overflowX) failed = true;
      console.log(`\n=== LIVE ${page} | errors=${errors.length} ===`);
      console.log(JSON.stringify(info.result.value, null, 2));
      if (errors.length > 0) console.log('ERRORS:', errors);

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await sharp(Buffer.from(shot.data, 'base64'))
        .webp({ quality: 82 })
        .toFile(path.join(OUT_DIR, `${page.replace('.html', '')}.webp`));

      ws.close();
      await fetch(`http://127.0.0.1:9232/json/close/${tab.id}`, { method: 'PUT' }).catch(() => {});
    }
  } finally {
    chrome.kill();
    await server.close();
  }

  if (failed) process.exit(1);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
