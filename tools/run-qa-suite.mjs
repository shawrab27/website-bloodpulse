import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const VIEWPORTS = [
  { width: 1918, height: 820, name: '1918x820 (Desktop Ultrawide Aspect)' },
  { width: 1366, height: 657, name: '1366x657 (Laptop Standard)' },
  { width: 1536, height: 730, name: '1536x730 (Laptop High-DPI)' },
  { width: 1920, height: 940, name: '1920x940 (Desktop 1080p Standard)' },
  { width: 2560, height: 1080, name: '2560x1080 (Cinema Ultrawide)' },
  { width: 390, height: 844, name: '390x844 (Mobile Portrait - iPhone 12/13/14)' },
  { width: 412, height: 915, name: '412x915 (Mobile Portrait - Pixel 7/Galaxy)' },
];

async function run() {
  console.log('[QA Suite] Starting Vite dev server...');
  const vite = spawn('npx.cmd', ['vite', '--port', '5173', '--strictPort'], { shell: true });
  await wait(2500);

  console.log('[QA Suite] Launching headless Chrome...');
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank',
  ]);
  await wait(1500);

  try {
    const newTabRes = await fetch('http://127.0.0.1:9222/json/new?http://localhost:5173/?debug=1', { method: 'PUT' });
    const tab = await newTabRes.json();
    const ws = new WebSocket(tab.webSocketDebuggerUrl);

    let idCounter = 1;
    const callbacks = new Map();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        const { resolve, reject } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    function sendCommand(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = idCounter++;
        callbacks.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise((resolve) => (ws.onopen = resolve));
    await sendCommand('Runtime.enable');
    await sendCommand('Page.enable');
    await sendCommand('Page.navigate', { url: 'http://localhost:5173/?debug=1' });

    for (let i = 0; i < 20; i++) {
      await wait(500);
      const readyRes = await sendCommand('Runtime.evaluate', { expression: 'typeof window.__qa !== "undefined"', returnByValue: true });
      if (readyRes.result?.value) break;
    }

    console.log('\n======================================================');
    console.log('1. HARNESS SELF-TEST (?qa_selftest=1)');
    console.log('======================================================');
    const selftestRes = await sendCommand('Runtime.evaluate', {
      expression: 'window.__qa.selftest()',
      returnByValue: true,
      awaitPromise: true,
    });
    console.log(JSON.stringify(selftestRes.result?.value, null, 2));

    console.log('\n======================================================');
    console.log('2. MULTI-VIEWPORT REAL SWEEP RUN (0..S4_END Forward & Back)');
    console.log('======================================================');

    let totalViolations = 0;
    const sweepResults = [];

    for (const vp of VIEWPORTS) {
      await sendCommand('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 500,
      });
      await sendCommand('Page.navigate', { url: 'http://localhost:5173/?debug=1' });
      for (let i = 0; i < 20; i++) {
        await wait(200);
        const readyRes = await sendCommand('Runtime.evaluate', { expression: 'typeof window.__qa !== "undefined"', returnByValue: true });
        if (readyRes.result?.value) break;
      }
      await wait(300);

      const res = await sendCommand('Runtime.evaluate', {
        expression: `window.__qa.sweep(2, ${vp.width}, ${vp.height})`,
        returnByValue: true,
        awaitPromise: true,
      });

      const val = res.result?.value;
      sweepResults.push({ viewport: vp.name, ...val });
      totalViolations += (val?.totalViolations || 0) + (val?.totalMismatches || 0);

      console.log(`Viewport ${vp.name.padEnd(46)}: ${val?.pass ? 'PASS' : 'FAIL'} | Violations: ${val?.totalViolations} | Mismatches: ${val?.totalMismatches} | Checks Executed: ${val?.totalChecksExecuted}`);
      if (val?.totalViolations > 0 || val?.totalMismatches > 0) {
        console.error('  Violations:', val.violations);
        console.error('  Mismatches:', val.signatureMismatches);
      }
    }

    console.log('\n======================================================');
    console.log('3. CONTACT POINT VERIFICATION');
    console.log('======================================================');
    const contactRes = await sendCommand('Runtime.evaluate', {
      expression: 'window.__qa.checkContact(0.1684, 1918, 820)',
      returnByValue: true,
      awaitPromise: true,
    });
    console.log(JSON.stringify(contactRes.result?.value, null, 2));

    console.log('\n======================================================');
    console.log('4. SCENE SCREENSHOTS (0, 5, 10, 20, 30, 40, 50%)');
    console.log('======================================================');
    const screenshotViewports = [
      { width: 1918, height: 820, dir: 'docs/qa/1918x820' },
      { width: 390, height: 844, dir: 'docs/qa/390x844' },
    ];
    const scrollP = [0.00, 0.05, 0.10, 0.20, 0.30, 0.40, 0.50];

    for (const sv of screenshotViewports) {
      const targetDir = path.join(process.cwd(), sv.dir);
      if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

      await sendCommand('Emulation.setDeviceMetricsOverride', {
        width: sv.width,
        height: sv.height,
        deviceScaleFactor: 1,
        mobile: sv.width < 500,
      });
      await wait(250);

      for (const p of scrollP) {
        await sendCommand('Runtime.evaluate', { expression: `window.__timeline.progress(${p})` });
        await wait(150);
        const shot = await sendCommand('Page.captureScreenshot', { format: 'png' });
        const filePath = path.join(targetDir, `scroll-${Math.round(p * 100).toString().padStart(2, '0')}pct.png`);
        fs.writeFileSync(filePath, Buffer.from(shot.data, 'base64'));
        console.log(`Saved screenshot: ${filePath}`);
      }
    }

    ws.close();
    try { chrome.kill(); } catch (e) {}
    try { vite.kill(); } catch (e) {}
    process.exit(totalViolations === 0 ? 0 : 1);
  } finally {
    try { chrome.kill(); } catch (e) {}
    try { vite.kill(); } catch (e) {}
  }
}

run().catch((err) => {
  console.error('[QA Suite Error]', err);
  process.exit(1);
});
