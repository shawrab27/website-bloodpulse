import { spawn } from 'child_process';
import sharp from 'sharp';
import { GROUND_Y } from '../src/config/layout.js';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function measureGroundGap() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9230',
    '--disable-gpu',
    '--no-sandbox',
    'about:blank'
  ]);

  await wait(1200);
  const tab = await (await fetch('http://127.0.0.1:9230/json/new?about:blank', { method: 'PUT' })).json();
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

  const viewports = [
    { width: 1918, height: 820, name: '1918x820' },
    { width: 390, height: 844, name: '390x844' }
  ];

  const results = [];

  try {
    for (const vp of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 500
      });

      await send('Page.navigate', { url: 'http://localhost:5173/' });
      await wait(1500);

      const data = await send('Runtime.evaluate', {
        expression: `(() => {
          window.__timeline.progress(0.25);
          const stage = document.getElementById('canvas-stage');
          const sRect = stage.getBoundingClientRect();
          const scale = sRect.width / 1920;

          const b1 = document.getElementById('butterfly-1');
          const art = b1.querySelector('.butterfly-art');
          const b1Rect = b1.getBoundingClientRect();
          const artRect = art.getBoundingClientRect();

          const roadSurface = document.getElementById('road-surface');
          const groundLine = document.getElementById('ground-line');
          const roadSurfaceY = roadSurface ? Number(roadSurface.getAttribute('y')) : NaN;
          const groundLineY1 = groundLine ? Number(groundLine.getAttribute('y1')) : NaN;
          const groundLineY2 = groundLine ? Number(groundLine.getAttribute('y2')) : NaN;
          const roadYMatchesGround =
            roadSurfaceY === ${GROUND_Y} &&
            groundLineY1 === ${GROUND_Y} &&
            groundLineY2 === ${GROUND_Y};

          const roadTopScreenY = sRect.top + ${GROUND_Y} * scale;
          const artBottomScreenY = artRect.bottom;
          const artBottomCanvasY = (artRect.bottom - sRect.top) / scale;
          const screenGap = Math.abs(artBottomScreenY - roadTopScreenY);
          const canvasGap = Math.abs(artBottomCanvasY - ${GROUND_Y});

          return {
            viewport: '${vp.name}',
            scale: Number(scale.toFixed(4)),
            roadSurfaceY,
            groundLineY1,
            groundLineY2,
            roadYMatchesGround,
            roadTopScreenY: Number(roadTopScreenY.toFixed(2)),
            artBottomScreenY: Number(artBottomScreenY.toFixed(2)),
            artBottomCanvasY: Number(artBottomCanvasY.toFixed(2)),
            screenGapPx: Number(screenGap.toFixed(2)),
            canvasGapPx: Number(canvasGap.toFixed(2)),
            passed: roadYMatchesGround && screenGap <= 2.0
          };
        })()`,
        returnByValue: true
      });

      results.push(data.result.value);
    }
  } finally {
    ws.close();
    chrome.kill();
  }

  return results;
}

if (process.argv[1] && process.argv[1].endsWith('measure-ground-gap.mjs')) {
  measureGroundGap().then(res => {
    console.table(res);
    const allPass = res.every(r => r.passed);
    process.exit(allPass ? 0 : 1);
  });
}
