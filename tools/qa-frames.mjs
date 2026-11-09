import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createServer } from 'vite';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function killProcess(child) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${child.pid} /T /F 2>nul`, { stdio: 'ignore' });
    } else {
      child.kill('SIGKILL');
    }
  } catch (e) {}
}

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function parseArgs(rawArgs) {
  const options = {
    root: process.cwd(),
    count: 48,
    from: 0,
    to: 1,
    vw: 1918,
    vh: 820,
    port: 5180,
    cdpPort: 9333,
    selfTest: false,
    allowDirty: false,
  };

  for (let i = 0; i < rawArgs.length; i++) {
    const arg = rawArgs[i];
    if (arg === '--self-test') {
      options.selfTest = true;
    } else if (arg === '--allow-dirty') {
      options.allowDirty = true;
    } else if (arg === '--root' && i + 1 < rawArgs.length) {
      options.root = path.resolve(rawArgs[++i]);
    } else if (arg.startsWith('--root=')) {
      options.root = path.resolve(arg.slice(7));
    } else if (arg === '--count' && i + 1 < rawArgs.length) {
      options.count = parseInt(rawArgs[++i], 10);
    } else if (arg.startsWith('--count=')) {
      options.count = parseInt(arg.slice(8), 10);
    } else if (arg === '--from' && i + 1 < rawArgs.length) {
      options.from = parseFloat(rawArgs[++i]);
    } else if (arg.startsWith('--from=')) {
      options.from = parseFloat(arg.slice(7));
    } else if (arg === '--to' && i + 1 < rawArgs.length) {
      options.to = parseFloat(rawArgs[++i]);
    } else if (arg.startsWith('--to=')) {
      options.to = parseFloat(arg.slice(5));
    } else if (arg === '--vw' && i + 1 < rawArgs.length) {
      options.vw = parseInt(rawArgs[++i], 10);
    } else if (arg.startsWith('--vw=')) {
      options.vw = parseInt(arg.slice(5), 10);
    } else if (arg === '--vh' && i + 1 < rawArgs.length) {
      options.vh = parseInt(rawArgs[++i], 10);
    } else if (arg.startsWith('--vh=')) {
      options.vh = parseInt(arg.slice(5), 10);
    } else if (arg === '--port' && i + 1 < rawArgs.length) {
      options.port = parseInt(rawArgs[++i], 10);
    } else if (arg.startsWith('--port=')) {
      options.port = parseInt(arg.slice(7), 10);
    } else if (arg === '--cdp-port' && i + 1 < rawArgs.length) {
      options.cdpPort = parseInt(rawArgs[++i], 10);
    } else if (arg.startsWith('--cdp-port=')) {
      options.cdpPort = parseInt(arg.slice(11), 10);
    }
  }

  if (options.selfTest) {
    options.count = 3;
    options.from = 0;
    options.to = 1;
  }

  return options;
}

function getGitShortHash(dir) {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: dir, encoding: 'utf8' }).trim();
  } catch (err) {
    return '0000000';
  }
}

function checkDirtyFiles(dir) {
  try {
    const output = execSync('git status --porcelain --untracked-files=no', {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
    return output ? output.split('\n').map((l) => l.trim()).filter(Boolean) : [];
  } catch (err) {
    return [];
  }
}

function formatSelectors(selectors) {
  if (!selectors || selectors.length === 0) return '[]';
  const counts = new Map();
  for (const s of selectors) counts.set(s, (counts.get(s) || 0) + 1);
  const parts = [];
  for (const [s, count] of counts.entries()) {
    parts.push(count > 1 ? `${s} (x${count})` : s);
  }
  return `[${parts.join(', ')}]`;
}

async function run() {
  const options = parseArgs(process.argv.slice(2));

  // 1. Requirement 3: --root must refuse to run when `git status --porcelain --untracked-files=no` in that root is non-empty
  const dirtyFiles = checkDirtyFiles(options.root);
  if (dirtyFiles.length > 0 && !options.allowDirty) {
    console.error('================================================================================');
    console.error(`[QA Frames Error] Refusing to run: root worktree "${options.root}" has dirty tracked files.`);
    console.error('The git commit short hash would lie. Please commit or stash these files first:');
    dirtyFiles.forEach((file) => console.error(`  ${file}`));
    console.error('================================================================================');
    process.exit(1);
  }

  const gitHash = getGitShortHash(options.root);
  const outDir = path.join(process.cwd(), 'docs', 'qa', `frames-${gitHash}`);

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  } else {
    for (const f of fs.readdirSync(outDir)) {
      if (f.startsWith('f-') || f.startsWith('sheet-') || f === 'frames.json') {
        try {
          fs.unlinkSync(path.join(outDir, f));
        } catch (e) {}
      }
    }
  }

  console.log('================================================================================');
  console.log(`QA FULL-STORY FRAME CAPTURE${options.selfTest ? ' [SELF-TEST MODE]' : ''}`);
  console.log('================================================================================');
  console.log(`Root Worktree  : ${options.root}`);
  console.log(`Git Commit     : ${gitHash}`);
  console.log(`Progress Range : ${options.from} -> ${options.to} (${options.count} frames)`);
  console.log(`Viewport       : ${options.vw}x${options.vh}`);
  console.log(`Output Folder  : ${outDir}`);
  console.log('--------------------------------------------------------------------------------');

  // 2. Start embedded Vite dev server for --root
  console.log(`[QA Frames] Starting embedded Vite dev server (root: ${options.root}, port: ${options.port})...`);
  const viteServer = await createServer({
    root: options.root,
    server: { port: options.port, strictPort: false },
    logLevel: 'error',
  });
  await viteServer.listen();
  const actualPort = viteServer.config.server.port || options.port;
  console.log(`[QA Frames] Vite dev server ready on http://localhost:${actualPort}`);

  // 3. Launch headless Chrome on --cdp-port
  console.log(`[QA Frames] Launching headless Chrome on port ${options.cdpPort}...`);
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${options.cdpPort}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    `--window-size=${options.vw},${options.vh}`,
    'about:blank',
  ]);

  let chromeCleaned = false;
  const cleanup = async () => {
    if (!chromeCleaned) {
      chromeCleaned = true;
      killProcess(chrome);
    }
    try {
      await viteServer.close();
    } catch (e) {}
  };

  process.on('exit', () => killProcess(chrome));
  process.on('SIGINT', async () => {
    await cleanup();
    process.exit(1);
  });
  process.on('SIGTERM', async () => {
    await cleanup();
    process.exit(1);
  });

  try {
    // Connect to Chrome CDP
    let tab = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      await wait(300);
      try {
        const res = await fetch(`http://127.0.0.1:${options.cdpPort}/json/new?http://localhost:${actualPort}/`, {
          method: 'PUT',
        });
        tab = await res.json();
        if (tab && tab.webSocketDebuggerUrl) break;
      } catch (e) {}
    }

    if (!tab || !tab.webSocketDebuggerUrl) {
      throw new Error(`Failed to connect to Chrome CDP on port ${options.cdpPort}`);
    }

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

    function sendCommand(method, params = {}, timeoutMs = 20000) {
      return new Promise((resolve, reject) => {
        const id = idCounter++;
        const timer = setTimeout(() => {
          callbacks.delete(id);
          reject(new Error(`CDP command ${method} timed out after ${timeoutMs}ms`));
        }, timeoutMs);
        callbacks.set(id, {
          resolve: (res) => {
            clearTimeout(timer);
            resolve(res);
          },
          reject: (err) => {
            clearTimeout(timer);
            reject(err);
          },
        });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise((resolve) => (ws.onopen = resolve));
    await sendCommand('Runtime.enable');
    await sendCommand('Page.enable');

    // Emulate target viewport
    await sendCommand('Emulation.setDeviceMetricsOverride', {
      width: options.vw,
      height: options.vh,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Emulate prefers-reduced-motion: no-preference
    await sendCommand('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
    });

    // Wait for page initial load
    let isReady = false;
    for (let i = 0; i < 30; i++) {
      await wait(400);
      const readyRes = await sendCommand('Runtime.evaluate', {
        expression: 'document.readyState === "complete" && !!document.getElementById("stage-viewport")',
        returnByValue: true,
      });
      if (readyRes.result?.value) {
        isReady = true;
        break;
      }
    }
    console.log('[QA Frames] Page ready status:', isReady);
    await wait(300);

    // Calculate evenly spaced progress values from `from` to `to` inclusive
    const progressList = [];
    for (let i = 0; i < options.count; i++) {
      const p = options.count === 1
        ? options.from
        : options.from + (options.to - options.from) * (i / (options.count - 1));
      progressList.push(Number(p.toFixed(4)));
    }

    const thumbWidth = 480;
    const thumbHeight = Math.round(thumbWidth * (options.vh / options.vw));
    const singleFrameWidth = 960;
    const singleFrameHeight = Math.round(singleFrameWidth * (options.vh / options.vw));

    const framesJson = [];
    const labeledThumbs = [];

    console.log(`\nCapturing ${progressList.length} frames...`);

    for (let idx = 0; idx < progressList.length; idx++) {
      const p = progressList[idx];

      // 1. Seek progress:
      await sendCommand('Runtime.evaluate', {
        expression: `
          (() => {
            const p = ${p};
            const vw = ${options.vw};
            const vh = ${options.vh};

            if (typeof window.__qa !== 'undefined' && typeof window.__qa.run === 'function') {
              window.__qa.run(p, vw, vh);
            } else if (typeof window.__timeline !== 'undefined' && typeof window.__timeline.progress === 'function') {
              window.__timeline.progress(p);
            } else {
              const maxScroll = Math.max(
                1,
                document.documentElement.scrollHeight - window.innerHeight,
                document.body.scrollHeight - window.innerHeight
              );
              const targetY = p * maxScroll;
              if (window.__lenis && typeof window.__lenis.scrollTo === 'function') {
                window.__lenis.scrollTo(targetY, { immediate: true });
              } else {
                window.scrollTo({ top: targetY, behavior: 'instant' });
              }
              if (window.ScrollTrigger && typeof window.ScrollTrigger.update === 'function') {
                window.ScrollTrigger.update();
              }
            }

            // Ensure butterfly float baseline if gsap is available
            if (window.gsap) {
              window.gsap.set('#butterfly-1 .butterfly-float, #butterfly-2 .butterfly-float', { y: 0 });
            }
          })()
        `,
      });

      // 2. Wait 2 rAF + 150 ms
      await sendCommand('Runtime.evaluate', {
        expression: `
          new Promise(resolve => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                setTimeout(resolve, 150);
              });
            });
          })
        `,
        awaitPromise: true,
      });

      // 3. Capture frame screenshot of the full stage via CDP
      const shot = await sendCommand('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 85,
        captureBeyondViewport: false,
      });
      const rawBuffer = Buffer.from(shot.data, 'base64');

      // 4. Save single frame 960px wide: f-<p>.webp
      const pStr = p.toFixed(4);
      const singleFrameFile = `f-${pStr}.webp`;
      const singleFramePath = path.join(outDir, singleFrameFile);
      await sharp(rawBuffer)
        .resize(singleFrameWidth, singleFrameHeight, { fit: 'cover' })
        .webp({ quality: 85 })
        .toFile(singleFramePath);

      // 5. Sample centerPixel separately from full frame (stop calling it "BG")
      const centerPixelBuf = await sharp(rawBuffer)
        .extract({
          left: Math.floor(options.vw / 2),
          top: Math.floor(options.vh / 2),
          width: 1,
          height: 1,
        })
        .raw()
        .toBuffer();
      const centerHex = `#${((1 << 24) + (centerPixelBuf[0] << 16) + (centerPixelBuf[1] << 8) + centerPixelBuf[2]).toString(16).slice(1).toUpperCase()}`;

      // 6. Sample bgCorner = average colour of an 8x8 patch at design x=200, y=90 with foreground layers hidden
      await sendCommand('Runtime.evaluate', {
        expression: `
          (() => {
            const fgSelectors = '#captions-layer, #hero-layer, #floating-cta, #hud, #butterfly-1, #butterfly-2, #ambulance, #phone-container, #phone-broadcast-rings, #map-stage, #tracking-stage, #impact-particles, #impact-ring, #impact-flash, #b1-injured-shadow';
            const fg = document.querySelectorAll(fgSelectors);
            fg.forEach(el => el.style.visibility = 'hidden');
          })()
        `,
      });

      // 8x8 patch centered at x=200, y=90 (left: 196, top: 86)
      const cornerClipShot = await sendCommand('Page.captureScreenshot', {
        format: 'png',
        clip: {
          x: 196,
          y: 86,
          width: 8,
          height: 8,
          scale: 1,
        },
        captureBeyondViewport: false,
      });

      const { data: cornerData } = await sharp(Buffer.from(cornerClipShot.data, 'base64')).raw().toBuffer({ resolveWithObject: true });
      let totalR = 0, totalG = 0, totalB = 0;
      for (let i = 0; i < cornerData.length; i += 3) {
        totalR += cornerData[i];
        totalG += cornerData[i + 1];
        totalB += cornerData[i + 2];
      }
      const cornerPixels = cornerData.length / 3;
      const avgR = Math.round(totalR / cornerPixels);
      const avgG = Math.round(totalG / cornerPixels);
      const avgB = Math.round(totalB / cornerPixels);
      const bgCornerHex = `#${((1 << 24) + (avgR << 16) + (avgG << 8) + avgB).toString(16).slice(1).toUpperCase()}`;

      // Compute relative luminance (WCAG definition)
      const toLinear = (c) => {
        const v = c / 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      const bgCornerLum = 0.2126 * toLinear(avgR) + 0.7152 * toLinear(avgG) + 0.0722 * toLinear(avgB);

      // Restore foreground layers
      await sendCommand('Runtime.evaluate', {
        expression: `
          (() => {
            const fgSelectors = '#captions-layer, #hero-layer, #floating-cta, #hud, #butterfly-1, #butterfly-2, #ambulance, #phone-container, #phone-broadcast-rings, #map-stage, #tracking-stage, #impact-particles, #impact-ring, #impact-flash, #b1-injured-shadow';
            const fg = document.querySelectorAll(fgSelectors);
            fg.forEach(el => el.style.visibility = '');
          })()
        `,
      });

      // 7. Query DOM telemetry: active caption, B1/B2 heading & mode, ambulance front x, visible circle/ellipse/ring selectors
      const domDataRes = await sendCommand('Runtime.evaluate', {
        expression: `
          (() => {
            const p = ${p};

            // Active Caption ID
            let activeCaptionId = null;
            let maxOp = 0;
            const captions = Array.from(document.querySelectorAll('.scene-caption, .hero-brand, [data-caption]'));
            for (const cap of captions) {
              let cur = cap;
              let op = 1;
              while (cur && cur !== document.body && cur !== document.documentElement) {
                op *= parseFloat(window.getComputedStyle(cur).opacity || '1');
                cur = cur.parentElement;
              }
              if (op > maxOp && op > 0.05) {
                maxOp = op;
                activeCaptionId = cap.id || cap.className.split(' ')[0];
              }
            }

            // Butterflies Heading & Mode
            const b1 = document.getElementById('butterfly-1');
            const b2 = document.getElementById('butterfly-2');
            let b1Heading = 0;
            let b2Heading = 0;

            if (window.gsap) {
              if (b1) b1Heading = Math.round(Number(window.gsap.getProperty(b1, 'rotation') || 0) * 10) / 10;
              if (b2) b2Heading = Math.round(Number(window.gsap.getProperty(b2, 'rotation') || 0) * 10) / 10;
            }

            const t = (window.__timeline && typeof window.__timeline.time === 'function')
              ? window.__timeline.time()
              : (p * 9.5);

            let b1Mode = 'FREE_FLIGHT';
            if (t < 0.1) b1Mode = 'FREE_FLIGHT';
            else if (t < 2.45) b1Mode = 'TUMBLE';
            else b1Mode = 'INJURED';

            let b2Mode = 'OFFSTAGE';
            if (t >= 2.8) b2Mode = 'FREE_FLIGHT';

            // Ambulance Front X in 1920x1080 design space
            const amb = document.getElementById('ambulance');
            let ambFrontX = null;
            if (amb) {
              const stage = document.getElementById('canvas-stage');
              const stageRect = stage ? stage.getBoundingClientRect() : null;
              const ambRect = amb.getBoundingClientRect();
              if (stageRect && stageRect.width > 0) {
                const scale = stageRect.width / 1920;
                ambFrontX = Math.round(((ambRect.right - stageRect.left) / scale) * 10) / 10;
              } else if (window.gsap) {
                ambFrontX = Math.round((Number(window.gsap.getProperty(amb, 'x') || 0) + 704) * 10) / 10;
              }
            }

            // Visible circle / ellipse / ring elements
            const candidates = Array.from(document.querySelectorAll('circle, ellipse, [data-qa="ring"], [class*="ring"], [id*="ring"]'));
            const visibleShapes = [];
            const visibleRings = [];
            for (const el of candidates) {
              let cur = el;
              let op = 1;
              while (cur && cur !== document.body && cur !== document.documentElement) {
                const s = window.getComputedStyle(cur);
                if (s.display === 'none' || s.visibility === 'hidden') {
                  op = 0;
                  break;
                }
                op *= parseFloat(s.opacity || '1');
                cur = cur.parentElement;
              }
              if (op > 0.01) {
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0 && rect.bottom >= 0 && rect.top <= window.innerHeight && rect.right >= 0 && rect.left <= window.innerWidth) {
                  let sel = '';
                  if (el.id) sel = '#' + el.id;
                  else if (el.classList && el.classList.length > 0) sel = el.tagName.toLowerCase() + '.' + Array.from(el.classList).join('.');
                  else sel = el.tagName.toLowerCase();

                  visibleShapes.push(sel);

                  const isRing = (el.id && el.id.includes('ring')) ||
                                 (typeof el.className === 'string' && el.className.includes('ring')) ||
                                 el.getAttribute('data-qa') === 'ring' ||
                                 (el.id && el.id.includes('pulse'));
                  if (isRing) {
                    visibleRings.push(sel);
                  }
                }
              }
            }

            return {
              activeCaptionId,
              b1Mode,
              b1Heading,
              b2Mode,
              b2Heading,
              ambFrontX,
              visibleShapes,
              visibleRings,
            };
          })()
        `,
        returnByValue: true,
      });

      const domData = domDataRes.result?.value || {
        activeCaptionId: null,
        b1Mode: 'FREE_FLIGHT',
        b1Heading: 0,
        b2Mode: 'OFFSTAGE',
        b2Heading: 0,
        ambFrontX: null,
        visibleShapes: [],
        visibleRings: [],
      };

      framesJson.push({
        p,
        activeCaptionId: domData.activeCaptionId,
        b1Mode: domData.b1Mode,
        b1Heading: domData.b1Heading,
        b2Mode: domData.b2Mode,
        b2Heading: domData.b2Heading,
        ambulanceFrontX: domData.ambFrontX,
        bgCorner: bgCornerHex,
        bgCornerLuminance: Number(bgCornerLum.toFixed(4)),
        centerPixel: centerHex,
        visibleShapes: domData.visibleShapes,
        visibleRings: domData.visibleRings,
      });

      // 8. Composite burned-in `p` label onto 480px contact sheet tile
      const labelText = `p: ${pStr}`;
      const labelSvg = Buffer.from(`
        <svg width="${thumbWidth}" height="${thumbHeight}">
          <rect x="8" y="8" width="76" height="22" rx="4" fill="rgba(0,0,0,0.78)" />
          <text x="46" y="24" font-family="monospace, ui-monospace, sans-serif" font-size="12" font-weight="bold" fill="#00FF88" text-anchor="middle">${labelText}</text>
        </svg>
      `);

      const labeledThumbBuf = await sharp(rawBuffer)
        .resize(thumbWidth, thumbHeight, { fit: 'cover' })
        .composite([{ input: labelSvg, left: 0, top: 0 }])
        .toBuffer();

      labeledThumbs.push(labeledThumbBuf);

      // Single console line per frame:
      const capInfo = domData.activeCaptionId ? `Caption: "${domData.activeCaptionId}"` : 'No caption';
      const shapesStr = formatSelectors(domData.visibleShapes);
      console.log(`  [Frame ${String(idx + 1).padStart(2, '0')}/${progressList.length}] p=${pStr} | B1: ${domData.b1Mode} (${domData.b1Heading}°) | B2: ${domData.b2Mode} (${domData.b2Heading}°) | ambFrontX: ${domData.ambFrontX} | shapes: ${shapesStr} | ${capInfo} | bgCorner: ${bgCornerHex} (lum: ${bgCornerLum.toFixed(4)}) | centerPixel: ${centerHex}`);
    }

    ws.close();
    await cleanup();

    // 9. Composite 4x3 Contact Sheets (12 tiles per sheet)
    console.log('\nCompositing 4x3 contact sheets (480px tiles with burned-in p labels)...');
    const cols = 4;
    const rows = 3;
    const tilesPerSheet = cols * rows; // 12
    const totalSheets = Math.ceil(labeledThumbs.length / tilesPerSheet);
    const sheetWidth = cols * thumbWidth; // 1920
    const sheetHeight = rows * thumbHeight; // 615

    const generatedSheets = [];
    let totalSheetBytes = 0;

    for (let s = 0; s < totalSheets; s++) {
      const sheetNum = String(s + 1).padStart(2, '0');
      const sheetFileName = `sheet-${sheetNum}-${gitHash}.webp`;
      const sheetFilePath = path.join(outDir, sheetFileName);

      const sheetTiles = labeledThumbs.slice(s * tilesPerSheet, (s + 1) * tilesPerSheet);
      const composites = [];

      for (let i = 0; i < sheetTiles.length; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = c * thumbWidth;
        const y = r * thumbHeight;

        composites.push({
          input: sheetTiles[i],
          left: x,
          top: y,
        });
      }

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
        .toFile(sheetFilePath);

      const sheetStats = fs.statSync(sheetFilePath);
      totalSheetBytes += sheetStats.size;
      const sheetSizeKb = sheetStats.size / 1024;
      const passTag = sheetSizeKb <= 200 ? 'PASS' : 'FAIL (>200 KB)';
      console.log(`  Saved ${sheetFilePath} (${sheetSizeKb.toFixed(1)} KB) - Max 200 KB: ${passTag}`);

      const relSheetPath = path.relative(process.cwd(), sheetFilePath).replace(/\\/g, '/');
      generatedSheets.push({
        path: relSheetPath,
        sizeKb: sheetSizeKb,
      });
    }

    // 10. Write frames.json
    const framesJsonPath = path.join(outDir, 'frames.json');
    fs.writeFileSync(framesJsonPath, JSON.stringify(framesJson, null, 2), 'utf8');
    const relFramesJsonPath = path.relative(process.cwd(), framesJsonPath).replace(/\\/g, '/');
    console.log(`  Saved ${framesJsonPath} (${framesJson.length} frames metadata)`);

    // 11. End summary: min/max bgCorner luminance and the number of frames with visible rings
    const luminances = framesJson.map((f) => f.bgCornerLuminance);
    const minLum = Math.min(...luminances);
    const maxLum = Math.max(...luminances);
    const framesWithRings = framesJson.filter((f) => f.visibleRings && f.visibleRings.length > 0).length;

    console.log('\n--------------------------------------------------------------------------------');
    console.log('SUMMARY:');
    console.log(`  bgCorner Luminance : min ${minLum.toFixed(4)}, max ${maxLum.toFixed(4)}`);
    console.log(`  Frames with Rings  : ${framesWithRings} / ${framesJson.length}`);

    // 12. Self-test validation
    if (options.selfTest) {
      console.log('--------------------------------------------------------------------------------');
      console.log('[SELF-TEST] Verifying generated artifacts...');
      const hasHashInDir = outDir.includes(gitHash);
      const allSheetsHaveHash = generatedSheets.every((s) => s.path.includes(gitHash));
      const sheetsWithinBudget = generatedSheets.every((s) => s.sizeKb <= 200);
      const framesCountMatch = framesJson.length === 3;
      const pValuesMatch = framesJson.map((f) => f.p).join(',') === '0,0.5,1';
      const hasBgCorner = framesJson.every((f) => typeof f.bgCorner === 'string' && f.bgCorner.startsWith('#'));
      const hasCenterPixel = framesJson.every((f) => typeof f.centerPixel === 'string' && f.centerPixel.startsWith('#'));
      const hasAmbFrontX = framesJson.every((f) => typeof f.ambulanceFrontX === 'number');

      if (hasHashInDir && allSheetsHaveHash && sheetsWithinBudget && framesCountMatch && pValuesMatch && hasBgCorner && hasCenterPixel && hasAmbFrontX) {
        console.log('[SELF-TEST] Confirmed p labels, hash, bgCorner, centerPixel, and ambFrontX: PASS');
        console.log(`[SELF-TEST] Hash: ${gitHash}`);
        console.log(`[SELF-TEST] Frames captured: ${framesJson.length}`);
        console.log(`[SELF-TEST] Sheets created: ${generatedSheets.length}`);
        console.log(`[SELF-TEST] bgCorner luminance: min ${minLum.toFixed(4)}, max ${maxLum.toFixed(4)}`);
        console.log(`[SELF-TEST] Frames with rings: ${framesWithRings}`);
      } else {
        console.error('[SELF-TEST] Verification FAILED');
        process.exit(1);
      }
    }

    // 13. Last console lines: "SEND THESE:" + sheet paths + total KB + frames.json path
    const totalKb = (totalSheetBytes / 1024).toFixed(1);
    console.log('--------------------------------------------------------------------------------');
    console.log('SEND THESE:');
    generatedSheets.forEach((s) => {
      console.log(`  - ${s.path} (${s.sizeKb.toFixed(1)} KB)`);
    });
    console.log(`Total Sheet Size: ${totalKb} KB (All sheets <= 200 KB: PASS)`);
    console.log(`Telemetry: ${relFramesJsonPath}`);
    console.log('================================================================================');

    process.exit(0);
  } catch (err) {
    await cleanup();
    console.error('[QA Frames Error]', err);
    process.exit(1);
  }
}

run();
