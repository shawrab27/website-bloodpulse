import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 20 distinct scroll progress values across CALM -> DUSK -> SIREN -> PEACH -> CALM
const PROGRESS_SAMPLES = [
  0.000, 0.035, 0.070, 0.100, 0.125,
  0.150, 0.165, 0.1684, 0.175, 0.190,
  0.210, 0.235, 0.260, 0.285, 0.305,
  0.325, 0.345, 0.365, 0.385, 0.400,
];

async function run() {
  const colorsDir = path.join(process.cwd(), 'docs', 'qa', 'colors');
  if (!fs.existsSync(colorsDir)) {
    fs.mkdirSync(colorsDir, { recursive: true });
  }

  console.log('[Color QA] Starting Vite dev server...');
  const vite = spawn('npx.cmd', ['vite', '--port', '5173', '--strictPort'], { shell: true });
  await wait(2500);

  console.log('[Color QA] Launching headless Chrome...');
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

    // Set standard 1920x1080 viewport for color calibration
    await sendCommand('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await wait(300);

    console.log(`\n--- CAPTURING ${PROGRESS_SAMPLES.length} DISTINCT COLOR SAMPLES ---`);
    const capturedImages = [];

    for (let i = 0; i < PROGRESS_SAMPLES.length; i++) {
      const p = PROGRESS_SAMPLES[i];
      await sendCommand('Runtime.evaluate', {
        expression: `window.__timeline.progress(${p})`,
      });
      await wait(150);

      const shot = await sendCommand('Page.captureScreenshot', { format: 'png' });
      const imgBuf = Buffer.from(shot.data, 'base64');
      const fileName = `sample-${String(i + 1).padStart(2, '0')}-p${p.toFixed(3)}.png`;
      const filePath = path.join(colorsDir, fileName);
      fs.writeFileSync(filePath, imgBuf);
      capturedImages.push({ index: i + 1, p, filePath, buffer: imgBuf });
      console.log(`  Captured Sample ${String(i + 1).padStart(2, '0')} at scroll ${(p * 100).toFixed(1)}% -> ${fileName}`);
    }

    ws.close();

    // 2. Generate contact sheet: 5 columns x 4 rows
    console.log('\n--- COMPOSITING CONTACT SHEET docs/qa/colors/sheet.webp ---');
    const thumbWidth = 320;
    const thumbHeight = 180;
    const cols = 5;
    const rows = 4;
    const sheetWidth = cols * thumbWidth;
    const sheetHeight = rows * thumbHeight;

    const composites = [];
    for (let i = 0; i < capturedImages.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * thumbWidth;
      const y = row * thumbHeight;

      const thumbBuf = await sharp(capturedImages[i].buffer)
        .resize(thumbWidth, thumbHeight, { fit: 'cover' })
        .toBuffer();

      composites.push({
        input: thumbBuf,
        left: x,
        top: y,
      });
    }

    const sheetPath = path.join(colorsDir, 'sheet.webp');
    await sharp({
      create: {
        width: sheetWidth,
        height: sheetHeight,
        channels: 4,
        background: { r: 24, g: 12, b: 16, alpha: 1 },
      },
    })
      .composite(composites)
      .webp({ quality: 80 })
      .toFile(sheetPath);

    const sheetStats = fs.statSync(sheetPath);
    console.log(`Contact sheet generated: ${sheetPath} (${(sheetStats.size / 1024).toFixed(1)} KB)`);
    try { chrome.kill(); } catch (e) {}
    try { vite.kill(); } catch (e) {}
    process.exit(0);
  } finally {
    try { chrome.kill(); } catch (e) {}
    try { vite.kill(); } catch (e) {}
  }
}

run().catch((err) => {
  console.error('[Color QA Error]', err);
  process.exit(1);
});
