import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function measureContactZOrder(options = {}) {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9253',
    '--disable-gpu',
    '--no-sandbox',
    'about:blank'
  ]);

  await wait(1200);
  const tab = await (await fetch('http://127.0.0.1:9253/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  let id = 1;
  const send = (method, params = {}) => new Promise((resolve) => {
    const curId = id++;
    const handler = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id === curId) { ws.removeEventListener('message', handler); resolve(msg.result); }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: curId, method, params }));
  });

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Runtime.enable');

  // Set desktop viewport 1918x820
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1918,
    height: 820,
    deviceScaleFactor: 1,
    mobile: false
  });

  await send('Page.navigate', { url: 'http://localhost:5173/' });
  await wait(1500);

  const testPoints = [
    { p: 0.1500, label: 'Outside Contact (Pre-contact)' },
    { p: 0.1684, label: 'Inside Contact (Impact beat)' },
    { p: 0.1750, label: 'Inside Contact (Knockback tumble)' },
    { p: 0.1850, label: 'Inside Contact (Rolling recovery)' },
  ];

  const results = [];

  for (const pt of testPoints) {
    const data = await send('Runtime.evaluate', {
      expression: `(() => {
        window.__timeline.progress(${pt.p});
        const b1 = document.getElementById('butterfly-1');
        const amb = document.getElementById('ambulance');

        // Check DOM order: does b1 follow amb in DOM?
        const isB1AfterAmb = (amb.compareDocumentPosition(b1) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

        const b1Rect = b1.getBoundingClientRect();
        const ambRect = amb.getBoundingClientRect();

        const overlapLeft = Math.max(b1Rect.left, ambRect.left);
        const overlapRight = Math.min(b1Rect.right, ambRect.right);
        const overlapTop = Math.max(b1Rect.top, ambRect.top);
        const overlapBottom = Math.min(b1Rect.bottom, ambRect.bottom);

        const hasOverlap = overlapRight > overlapLeft && overlapBottom > overlapTop;
        let topElementAtOverlap = null;

        if (hasOverlap) {
          const cx = (overlapLeft + overlapRight) / 2;
          const cy = (overlapTop + overlapBottom) / 2;
          const el = document.elementFromPoint(cx, cy);
          topElementAtOverlap = el ? (el.closest('#butterfly-1, #ambulance')?.id || el.id || el.tagName) : null;
        }

        return {
          p: '${pt.p.toFixed(4)}',
          label: '${pt.label}',
          inContactWindow: ${pt.p >= 0.1684},
          b1DrawnAboveAmbulance: isB1AfterAmb,
          stackingOrder: isB1AfterAmb ? 'butterfly-1 ABOVE ambulance' : 'ambulance ABOVE butterfly-1',
          hasOverlap,
          topElementAtOverlap: topElementAtOverlap || 'N/A'
        };
      })()`,
      returnByValue: true
    });

    results.push(data.result.value);
  }

  // Also test backward scrub to verify scrub safety
  const scrubBackData = await send('Runtime.evaluate', {
    expression: `(() => {
      window.__timeline.progress(0.1850);
      window.__timeline.progress(0.1500);
      const b1 = document.getElementById('butterfly-1');
      const amb = document.getElementById('ambulance');
      const isB1AfterAmb = (amb.compareDocumentPosition(b1) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      return {
        p: '0.1500 (scrub back)',
        label: 'Outside Contact (Scrubbed Back)',
        inContactWindow: false,
        b1DrawnAboveAmbulance: isB1AfterAmb,
        stackingOrder: isB1AfterAmb ? 'butterfly-1 ABOVE ambulance' : 'ambulance ABOVE butterfly-1',
        hasOverlap: false,
        topElementAtOverlap: 'N/A'
      };
    })()`,
    returnByValue: true
  });
  results.push(scrubBackData.result.value);

  // Capture screenshot crop around contact at p = 0.1750
  await send('Runtime.evaluate', { expression: `window.__timeline.progress(0.1750);` });
  await wait(200);

  const rectData = await send('Runtime.evaluate', {
    expression: `(() => {
      const b1 = document.getElementById('butterfly-1');
      const r = b1.getBoundingClientRect();
      return { x: Math.floor(r.left - 40), y: Math.floor(r.top - 40), width: Math.ceil(r.width + 120), height: Math.ceil(r.height + 80) };
    })()`,
    returnByValue: true
  });

  const crop = rectData.result.value;
  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    clip: {
      x: Math.max(0, crop.x),
      y: Math.max(0, crop.y),
      width: crop.width,
      height: crop.height,
      scale: 1
    }
  });

  ws.close();
  chrome.kill();

  const outDir = path.resolve('docs/qa');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const commitHash = options.hash || 'HEAD';
  const outPath = path.join(outDir, `contact-zorder-${commitHash}.png`);
  fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  console.log(`Saved contact crop to ${outPath}`);

  return results;
}

if (process.argv[1] && process.argv[1].endsWith('measure-contact-zorder.mjs')) {
  const hashArg = process.argv[2] || 'pending';
  measureContactZOrder({ hash: hashArg }).then(res => {
    console.table(res);
    const pass = res.slice(1, 4).every(r => r.b1DrawnAboveAmbulance) && !res[0].b1DrawnAboveAmbulance && !res[4].b1DrawnAboveAmbulance;
    process.exit(pass ? 0 : 1);
  }).catch(e => {
    console.error(e);
    process.exit(1);
  });
}
