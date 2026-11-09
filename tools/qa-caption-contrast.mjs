import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import sharp from 'sharp';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// WCAG relative luminance
function getLuminance(r255, g255, b255) {
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r255) + 0.7152 * toLinear(g255) + 0.0722 * toLinear(b255);
}

function getContrast(lum1, lum2) {
  const l1 = Math.max(lum1, lum2);
  const l2 = Math.min(lum1, lum2);
  return (l1 + 0.05) / (l2 + 0.05);
}

function parseRgb(colorStr) {
  const m = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m) {
    return { r: parseInt(m[1], 10), g: parseInt(m[2], 10), b: parseInt(m[3], 10) };
  }
  return { r: 255, g: 255, b: 255 };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export async function runCaptionContrastCheck({ port = 5173, viewports = [{ width: 1918, height: 820 }, { width: 390, height: 844 }] } = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-contrast-'));
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9225',
    `--user-data-dir=${tmpDir}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank'
  ]);

  await wait(1200);

  let tab = null;
  for (let attempt = 0; attempt < 30; attempt++) {
    await wait(300);
    try {
      const res = await fetch('http://127.0.0.1:9225/json/new?about:blank', { method: 'PUT' });
      tab = await res.json();
      if (tab && tab.webSocketDebuggerUrl) break;
    } catch (e) {}
  }
  if (!tab) {
    chrome.kill();
    throw new Error('Failed to connect to Chrome on port 9225');
  }

  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  let id = 1;
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const curId = id++;
    const timer = setTimeout(() => {
      ws.removeEventListener('message', handler);
      reject(new Error(`Timeout waiting for CDP method ${method}`));
    }, 15000);
    const handler = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id === curId) {
        clearTimeout(timer);
        ws.removeEventListener('message', handler);
        resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: curId, method, params }));
  });

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Runtime.enable');

  const allResults = [];
  const violations = [];

  try {
    for (const vp of viewports) {
      console.log(`\n======================================================`);
      console.log(`Checking Viewport: ${vp.width}x${vp.height}`);
      console.log(`======================================================`);

      await send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 500
      });

      await send('Page.navigate', { url: `http://localhost:${port}/` });

      // Wait for page and timeline to be ready
      for (let i = 0; i < 40; i++) {
        await wait(200);
        const ready = await send('Runtime.evaluate', {
          expression: 'Boolean(window.__timeline)',
          returnByValue: true
        });
        if (ready?.result?.value) break;
      }
      await wait(300);

      // Read caption elements and scroll windows dynamically from window.__timeline
      const windowsRes = await send('Runtime.evaluate', {
        expression: `(() => {
          const tl = window.__timeline;
          if (!tl) return null;
          const totalDur = tl.duration();
          const captions = Array.from(document.querySelectorAll('.scene-caption'));
          const tweens = tl.getChildren(true, true, true);
          const list = [];
          for (const cap of captions) {
            const id = cap.id;
            const capTweens = tweens.filter(tw => tw.targets && tw.targets().includes(cap));
            const opTweens = capTweens.filter(tw => tw.vars && tw.vars.opacity !== undefined);
            if (opTweens.length >= 2) {
              opTweens.sort((a, b) => a.startTime() - b.startTime());
              const inTween = opTweens[0];
              const outTween = opTweens[opTweens.length - 1];
              const startT = inTween.startTime() + inTween.duration();
              const endT = outTween.startTime();
              list.push({
                id,
                startP: Number((startT / totalDur).toFixed(3)),
                endP: Number((endT / totalDur).toFixed(3)),
                startT,
                endT
              });
            }
          }
          return list;
        })()`,
        returnByValue: true
      });

      const captionWindows = windowsRes?.result?.value || [];
      if (!captionWindows.length) {
        throw new Error('No caption windows found in timeline');
      }

      for (const capWin of captionWindows) {
        const { id: capId, startP, endP } = capWin;

        // 6 points: start, 4 evenly spaced inner points, end
        const step = (endP - startP) / 5;
        const pValues = [
          startP,
          Number((startP + step * 1).toFixed(4)),
          Number((startP + step * 2).toFixed(4)),
          Number((startP + step * 3).toFixed(4)),
          Number((startP + step * 4).toFixed(4)),
          endP
        ];

        console.log(`Checking ${capId} (${vp.width}x${vp.height}) across window [${startP}..${endP}] (6 points)...`);

        for (const p of pValues) {
          // Set progress and wait for settle
          await send('Runtime.evaluate', { expression: `window.__timeline.progress(${p})` });
          await wait(50);

          // Get caption bounding box and text styling
          const metaRes = await send('Runtime.evaluate', {
            expression: `(() => {
              const el = document.getElementById('${capId}');
              if (!el) return null;
              const rect = el.getBoundingClientRect();
              const h2 = el.querySelector('h2');
              const pEl = el.querySelector('p');

              const h2Style = h2 ? window.getComputedStyle(h2) : null;
              const pStyle = pEl ? window.getComputedStyle(pEl) : null;

              return {
                rect: {
                  left: Math.round(rect.left),
                  top: Math.round(rect.top),
                  width: Math.round(rect.width),
                  height: Math.round(rect.height)
                },
                h2: h2Style ? {
                  color: h2Style.color,
                  fontSize: parseFloat(h2Style.fontSize),
                  fontWeight: parseInt(h2Style.fontWeight, 10) || 400
                } : null,
                p: pStyle ? {
                  color: pStyle.color,
                  fontSize: parseFloat(pStyle.fontSize),
                  fontWeight: parseInt(pStyle.fontWeight, 10) || 400
                } : null
              };
            })()`,
            returnByValue: true
          });

          const meta = metaRes?.result?.value;
          if (!meta || meta.rect.width <= 0 || meta.rect.height <= 0) continue;

          // Hide caption text for background sampling and wait for repaint
          await send('Runtime.evaluate', {
            expression: `new Promise(resolve => {
              const el = document.getElementById('${capId}');
              if (el) {
                const cs = window.getComputedStyle(el);
                const hasPanel = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
                if (hasPanel) {
                  el.dataset.prevOpacity = el.style.opacity;
                  el.style.opacity = '1';
                  el.querySelectorAll('h2, p, span, a').forEach(t => t.style.visibility = 'hidden');
                } else {
                  el.style.visibility = 'hidden';
                }
              }
              document.body.offsetHeight;
              requestAnimationFrame(() => requestAnimationFrame(resolve));
            })`,
            awaitPromise: true
          });

          // Screenshot
          const shot = await send('Page.captureScreenshot', { format: 'png' });
          const shotBuf = Buffer.from(shot.data, 'base64');

          // Restore caption visibility
          await send('Runtime.evaluate', {
            expression: `new Promise(resolve => {
              const el = document.getElementById('${capId}');
              if (el) {
                if (el.dataset.prevOpacity !== undefined) {
                  el.style.opacity = el.dataset.prevOpacity;
                  delete el.dataset.prevOpacity;
                }
                el.style.visibility = '';
                el.querySelectorAll('h2, p, span, a').forEach(t => t.style.visibility = '');
              }
              document.body.offsetHeight;
              requestAnimationFrame(() => requestAnimationFrame(resolve));
            })`,
            awaitPromise: true
          });

          // Crop and sample background pixels inside caption bounding box
          const cropLeft = Math.max(0, meta.rect.left);
          const cropTop = Math.max(0, meta.rect.top);
          const cropWidth = Math.min(vp.width - cropLeft, meta.rect.width);
          const cropHeight = Math.min(vp.height - cropTop, meta.rect.height);

          if (cropWidth <= 0 || cropHeight <= 0) continue;

          const { data: rawBg, info } = await sharp(shotBuf)
            .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true });

          let minBgLum = 1.0;
          let maxBgLum = 0.0;
          let darkestPixel = { r: 0, g: 0, b: 0 };
          let lightestPixel = { r: 255, g: 255, b: 255 };

          const channels = 4; // Always 4 because of ensureAlpha()
          // Inset by 8px so we sample inside the panel surface (avoiding transparent rounded corners)
          const insetX = cropWidth > 20 ? 8 : 0;
          const insetY = cropHeight > 20 ? 8 : 0;
          for (let y = insetY; y < cropHeight - insetY; y += 4) {
            for (let x = insetX; x < cropWidth - insetX; x += 4) {
              const idx = (y * cropWidth + x) * channels;
              const r = rawBg[idx];
              const g = rawBg[idx + 1];
              const b = rawBg[idx + 2];
              const lum = getLuminance(r, g, b);
              if (lum < minBgLum) {
                minBgLum = lum;
                darkestPixel = { r, g, b };
              }
              if (lum > maxBgLum) {
                maxBgLum = lum;
                lightestPixel = { r, g, b };
              }
            }
          }

          // Evaluate contrast for both h2 and p
          const textElements = [];
          if (meta.h2) textElements.push({ role: 'h2', ...meta.h2 });
          if (meta.p) textElements.push({ role: 'p', ...meta.p });

          for (const item of textElements) {
            const rgb = parseRgb(item.color);
            const textLum = getLuminance(rgb.r, rgb.g, rgb.b);

            const crDark = getContrast(textLum, minBgLum);
            const crLight = getContrast(textLum, maxBgLum);
            const worstRatio = Math.min(crDark, crLight);
            const worstBgPixel = crDark < crLight ? darkestPixel : lightestPixel;
            const worstBgLum = crDark < crLight ? minBgLum : maxBgLum;

            // Large text check: 14pt (18.66px) bold (>=700) or 18pt (24px) regular
            const isLarge = (item.fontWeight >= 700 && item.fontSize >= 18.66) || (item.fontSize >= 24);
            const threshold = isLarge ? 3.0 : 4.5;
            const passed = worstRatio >= threshold;

            const record = {
              viewport: `${vp.width}x${vp.height}`,
              caption: capId,
              role: item.role,
              p: p.toFixed(4),
              textColor: rgbToHex(rgb.r, rgb.g, rgb.b),
              textLum: textLum.toFixed(4),
              worstBg: rgbToHex(worstBgPixel.r, worstBgPixel.g, worstBgPixel.b),
              worstBgLum: worstBgLum.toFixed(4),
              ratio: worstRatio.toFixed(2),
              threshold: threshold.toFixed(1),
              isLarge,
              passed
            };

            allResults.push(record);
            if (!passed) {
              violations.push(record);
            }
          }
        }
      }
    }
  } finally {
    ws.close();
    chrome.kill();
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch (e) {}
  }

  return { allResults, violations };
}

// Direct execution CLI
if (process.argv[1] && process.argv[1].endsWith('qa-caption-contrast.mjs')) {
  console.log('Running CAPTION_LOW_CONTRAST QA Check...');
  runCaptionContrastCheck()
    .then(({ allResults, violations }) => {
      console.log(`\n======================================================`);
      console.log(`CAPTION CONTRAST CHECK COMPLETE: ${allResults.length} checks, ${violations.length} violations`);
      console.log(`======================================================`);

      if (violations.length > 0) {
        console.log('\n--- FAILURES DETECTED (CAPTION_LOW_CONTRAST) ---');
        console.table(violations.map(v => ({
          Viewport: v.viewport,
          Caption: v.caption,
          Role: v.role,
          p: v.p,
          'Text Color': v.textColor,
          'Worst BG': v.worstBg,
          'Ratio': `${v.ratio}:1`,
          'Threshold': `${v.threshold}:1 (${v.isLarge ? 'Large' : 'Normal'})`,
          'Status': 'FAIL'
        })));
        process.exit(1);
      } else {
        console.log('\n--- ALL CAPTIONS PASSED WCAG CONTRAST REQUIREMENTS ---');
        console.table(allResults.map(v => ({
          Viewport: v.viewport,
          Caption: v.caption,
          Role: v.role,
          p: v.p,
          'Text Color': v.textColor,
          'Worst BG': v.worstBg,
          'Ratio': `${v.ratio}:1`,
          'Threshold': `${v.threshold}:1 (${v.isLarge ? 'Large' : 'Normal'})`,
          'Status': 'PASS'
        })));
        process.exit(0);
      }
    })
    .catch((err) => {
      console.error('Fatal error in caption contrast check:', err);
      process.exit(2);
    });
}
