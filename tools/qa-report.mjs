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

const VIEWPORT = { width: 1918, height: 820 };
const TARGET_PORT = 5173;
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP_PORT = 9222;

const SCENES = [
  { id: 's1', name: 'Scene 1', start: 0.0, end: 1.0 },
  { id: 's2', name: 'Scene 2', start: 1.0, end: 1.9 },
  { id: 's3', name: 'Scene 3', start: 1.9, end: 2.8 },
  { id: 's4', name: 'Scene 4', start: 2.8, end: 3.8 },
];
const TOTAL_DURATION = 9.5;
const CHECKPOINTS_PER_SCENE = 12;

async function run() {
  const isSelfTest = process.argv.includes('--self-test');
  const reportDir = path.join(process.cwd(), 'docs', 'qa', 'report');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }

  console.log('================================================================================');
  console.log(`QA REPORT GENERATOR (Viewport: ${VIEWPORT.width}x${VIEWPORT.height})${isSelfTest ? ' [SELF-TEST MODE]' : ''}`);
  console.log('================================================================================');

  console.log('[QA Report] Starting embedded Vite dev server...');
  const viteServer = await createServer({
    server: { port: TARGET_PORT, strictPort: false },
    logLevel: 'error',
  });
  await viteServer.listen();
  const actualPort = viteServer.config.server.port || TARGET_PORT;
  console.log(`[QA Report] Vite dev server ready on http://localhost:${actualPort}`);

  console.log('[QA Report] Launching headless Chrome on port', CDP_PORT, '...');
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank',
  ]);
  await wait(1800);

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

  process.on('exit', () => {
    killProcess(chrome);
  });
  process.on('SIGINT', async () => {
    await cleanup();
    process.exit(1);
  });
  process.on('SIGTERM', async () => {
    await cleanup();
    process.exit(1);
  });

  try {
    const newTabRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?http://localhost:${actualPort}/?debug=1`, { method: 'PUT' });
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

    function sendCommand(method, params = {}, timeoutMs = 15000) {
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

    // Set exact target viewport before navigation so initial layout computes with target viewport
    await sendCommand('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT.width,
      height: VIEWPORT.height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await wait(200);

    await sendCommand('Page.navigate', { url: `http://localhost:${actualPort}/?debug=1` });

    // Wait for QA harness ready
    let isReady = false;
    for (let i = 0; i < 30; i++) {
      await wait(400);
      const readyRes = await sendCommand('Runtime.evaluate', {
        expression: 'typeof window.__qa !== "undefined" && typeof window.__timeline !== "undefined"',
        returnByValue: true,
      });
      if (readyRes.result?.value) {
        isReady = true;
        break;
      }
    }
    console.log('[QA Report] Harness ready status:', isReady);
    if (!isReady) {
      throw new Error('QA Harness did not initialize in browser (window.__qa undefined)');
    }

    // Install PerformanceObserver and frame gap tracker in browser
    await sendCommand('Runtime.evaluate', {
      expression: `
        window.__qa_perf = {
          longTaskCount: 0,
          longTasks: [],
          maxFrameGap: 0,
          lastFrameTime: performance.now()
        };
        try {
          const obs = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__qa_perf.longTaskCount++;
              window.__qa_perf.longTasks.push({
                duration: Math.round(entry.duration * 100) / 100,
                startTime: Math.round(entry.startTime * 100) / 100
              });
            }
          });
          obs.observe({ entryTypes: ['longtask'] });
        } catch (e) {}

        function __trackFrameGap(now) {
          if (window.__qa_perf.lastFrameTime) {
            const gap = now - window.__qa_perf.lastFrameTime;
            if (gap > window.__qa_perf.maxFrameGap) {
              window.__qa_perf.maxFrameGap = gap;
            }
          }
          window.__qa_perf.lastFrameTime = now;
          requestAnimationFrame(__trackFrameGap);
        }
        requestAnimationFrame(__trackFrameGap);
      `,
    });

    const allCheckpoints = [];
    const sceneSummaries = [];
    let totalViolationsCount = 0;

    for (const scene of SCENES) {
      console.log(`\n--- Inspecting ${scene.name} (${scene.id}): 12 Checkpoints [t: ${scene.start}s - ${scene.end}s] ---`);
      const sceneCheckpoints = [];
      const capturedBuffers = [];
      let sceneViolations = 0;

      for (let k = 0; k < CHECKPOINTS_PER_SCENE; k++) {
        const time = scene.start + (k / (CHECKPOINTS_PER_SCENE - 1)) * (scene.end - scene.start);
        const progress = Math.min(1.0, Math.max(0.0, time / TOTAL_DURATION));

        // Self-test injected defects
        if (isSelfTest) {
          if (scene.id === 's1' && k === 5) {
            // Defect 1: Inject ghost caption opacity on caption-s4 during Scene 1
            await sendCommand('Runtime.evaluate', {
              expression: `
                const cap = document.getElementById('caption-s4');
                if (cap) cap.style.opacity = '0.5';
              `,
            });
          }
          if (scene.id === 's2' && k === 7) {
            // Defect 2: Inject forbidden circle shape into FX layer
            await sendCommand('Runtime.evaluate', {
              expression: `
                const fx = document.getElementById('impact-particles');
                if (fx) {
                  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                  circle.id = 'injected-defect-circle';
                  circle.setAttribute('cx', '50');
                  circle.setAttribute('cy', '50');
                  circle.setAttribute('r', '20');
                  circle.setAttribute('fill', '#C30121');
                  fx.appendChild(circle);
                }
              `,
            });
          }
        }

        // Run inspection snippet in page context
        const inspectRes = await sendCommand('Runtime.evaluate', {
          expression: `
            (() => {
              const p = ${progress};
              const vw = ${VIEWPORT.width};
              const vh = ${VIEWPORT.height};

              // Ensure idle float offset is at baseline for deterministic measurement
              if (window.gsap) {
                window.gsap.set('#butterfly-1 .butterfly-float, #butterfly-2 .butterfly-float', { y: 0 });
              }

              // Run Layout Guard check
              const qaResult = window.__qa.run(p, vw, vh);

              // Helper for canvas bounding box
              function getCanvasBBox(element) {
                if (!element) return null;
                const stage = document.getElementById('canvas-stage');
                if (!stage) return null;
                const stageRect = stage.getBoundingClientRect();
                const elRect = element.getBoundingClientRect();
                const scale = stageRect.width / 1920;
                if (scale <= 0) return null;
                const left = (elRect.left - stageRect.left) / scale;
                const top = (elRect.top - stageRect.top) / scale;
                const width = elRect.width / scale;
                const height = elRect.height / scale;
                return {
                  left: Math.round(left * 10) / 10,
                  top: Math.round(top * 10) / 10,
                  right: Math.round((left + width) * 10) / 10,
                  bottom: Math.round((top + height) * 10) / 10,
                  width: Math.round(width * 10) / 10,
                  height: Math.round(height * 10) / 10,
                  centerX: Math.round((left + width / 2) * 10) / 10,
                  centerY: Math.round((top + height / 2) * 10) / 10,
                };
              }

              // Active caption
              const captions = Array.from(document.querySelectorAll('.scene-caption, .hero-brand'));
              let activeCap = null;
              let maxOp = 0;
              for (const c of captions) {
                let cur = c;
                let op = 1;
                while (cur && cur !== document.body && cur !== document.documentElement) {
                  op *= parseFloat(window.getComputedStyle(cur).opacity || '1');
                  cur = cur.parentElement;
                }
                if (op > maxOp && op > 0.05) {
                  maxOp = op;
                  activeCap = {
                    id: c.id || c.className,
                    opacity: parseFloat(op.toFixed(3)),
                    text: (c.innerText || c.textContent || '').replace(/\\s+/g, ' ').trim()
                  };
                }
              }

              // Rects
              const b1El = document.getElementById('butterfly-1');
              const b2El = document.getElementById('butterfly-2');
              const ambEl = document.getElementById('ambulance');
              const phoneEl = document.getElementById('phone-container');

              const b1Box = getCanvasBBox(b1El);
              const b2Box = getCanvasBBox(b2El);
              const ambBox = getCanvasBBox(ambEl);
              const phoneBox = getCanvasBBox(phoneEl);

              // Overlaps
              let b1AmbulanceOverlap = 0;
              if (b1Box && ambBox) {
                const ambFrontBox = {
                  left: ambBox.right - 100,
                  right: ambBox.right,
                  top: ambBox.top,
                  bottom: ambBox.bottom,
                };
                b1AmbulanceOverlap = Math.max(0, Math.min(b1Box.right, ambFrontBox.right) - Math.max(b1Box.left, ambFrontBox.left));
              }

              let b1B2Distance = null;
              if (b1Box && b2Box) {
                b1B2Distance = Math.hypot(b1Box.centerX - b2Box.centerX, b1Box.centerY - b2Box.centerY);
              }

              // Heading modes from HUD telemetry
              const hudLines = qaResult.hudLines || [];
              const b1Line = hudLines[0] || '';
              const b2Line = hudLines[1] || '';
              const b1Mode = (b1Line.match(/B1\\s+(\\w+)/) || [])[1] || 'FREE_FLIGHT';
              const b2Mode = (b2Line.match(/B2\\s+(\\w+)/) || [])[1] || 'FREE_FLIGHT';

              return {
                progress: ${Number(progress.toFixed(4))},
                time: ${Number(time.toFixed(3))},
                visibleCaption: activeCap,
                headingMode: {
                  butterfly1: b1Mode,
                  butterfly2: b2Mode,
                  rawTelemetry: hudLines
                },
                rects: {
                  butterfly1: b1Box,
                  butterfly2: b2Box,
                  ambulance: ambBox,
                  phone: phoneBox
                },
                overlaps: {
                  b1AmbulanceOverlapPx: Math.round(b1AmbulanceOverlap * 10) / 10,
                  b1B2DistancePx: b1B2Distance !== null ? Math.round(b1B2Distance * 10) / 10 : null
                },
                violations: qaResult.violations || [],
                checksCount: qaResult.checksCount || 0
              };
            })()
          `,
          returnByValue: true,
          awaitPromise: true,
        });

        if (!inspectRes.result?.value || inspectRes.exceptionDetails) {
          console.error('[Inspect Error]', inspectRes.exceptionDetails || inspectRes);
        }
        const data = inspectRes.result?.value || {};
        data.scene = scene.id;
        data.checkpoint = k + 1;

        if (data.violations && data.violations.length > 0) {
          sceneViolations += data.violations.length;
          totalViolationsCount += data.violations.length;
        }

        sceneCheckpoints.push(data);
        allCheckpoints.push(data);

        // Capture frame for contact sheet
        await sendCommand('Runtime.evaluate', {
          expression: 'new Promise(r => requestAnimationFrame(r))',
          awaitPromise: true,
        });
        const shot = await sendCommand('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 80,
          captureBeyondViewport: false,
        });
        capturedBuffers.push(Buffer.from(shot.data, 'base64'));

        const capText = data.visibleCaption ? `Caption: "${data.visibleCaption.id}"` : 'No caption';
        const vCount = data.violations?.length || 0;
        const vTag = vCount > 0 ? `[FAIL: ${vCount} violations]` : '[PASS]';
        console.log(`  #${String(k + 1).padStart(2, '0')} | p: ${data.progress.toFixed(4)} (t: ${data.time.toFixed(2)}s) | Mode: ${data.headingMode.butterfly1} | ${capText} | ${vTag}`);
        if (vCount > 0) {
          data.violations.forEach((v) => console.log(`     -> Violation: ${v.type} - ${v.message}`));
        }

        // Clean up self-test defects after evaluation
        if (isSelfTest) {
          if (scene.id === 's1' && k === 5) {
            await sendCommand('Runtime.evaluate', {
              expression: `
                const cap = document.getElementById('caption-s4');
                if (cap) cap.style.opacity = '0';
              `,
            });
          }
          if (scene.id === 's2' && k === 7) {
            await sendCommand('Runtime.evaluate', {
              expression: `
                const circle = document.getElementById('injected-defect-circle');
                if (circle) circle.remove();
              `,
            });
          }
        }
      }

      // 4x3 Contact sheet generation: 4 cols x 3 rows = 12 frames
      console.log(`\n  Compositing contact sheet for ${scene.name} (sheet-${scene.id}.webp)...`);
      const thumbWidth = 480;
      const thumbHeight = Math.round(thumbWidth * (VIEWPORT.height / VIEWPORT.width)); // 480 * (820 / 1918) = 205
      const cols = 4;
      const rows = 3;
      const sheetWidth = cols * thumbWidth; // 1920
      const sheetHeight = rows * thumbHeight; // 615

      const composites = [];
      for (let i = 0; i < capturedBuffers.length; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = c * thumbWidth;
        const y = r * thumbHeight;

        const thumbBuf = await sharp(capturedBuffers[i])
          .resize(thumbWidth, thumbHeight, { fit: 'cover' })
          .toBuffer();

        composites.push({
          input: thumbBuf,
          left: x,
          top: y,
        });
      }

      const sheetPath = path.join(reportDir, `sheet-${scene.id}.webp`);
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
      const sheetSizeKb = sheetStats.size / 1024;
      console.log(`  Saved ${sheetPath} (${sheetSizeKb.toFixed(1)} KB) - Max 200 KB: ${sheetSizeKb <= 200 ? 'PASS' : 'FAIL'}`);

      sceneSummaries.push({
        id: scene.id,
        name: scene.name,
        violations: sceneViolations,
        sheetSizeKb: parseFloat(sheetSizeKb.toFixed(1)),
        pass: sceneViolations === 0 && sheetSizeKb <= 200,
      });
    }

    // Retrieve PerformanceObserver results
    const perfRes = await sendCommand('Runtime.evaluate', {
      expression: `({
        longTaskCount: window.__qa_perf.longTaskCount,
        longTasks: window.__qa_perf.longTasks,
        maxFrameGap: Math.round(window.__qa_perf.maxFrameGap * 100) / 100
      })`,
      returnByValue: true,
    });
    const perfData = perfRes.result?.value || { longTaskCount: 0, longTasks: [], maxFrameGap: 0 };

    ws.close();
    await cleanup();

    // 1. Output report.json
    const reportData = {
      timestamp: new Date().toISOString(),
      viewport: VIEWPORT,
      isSelfTest,
      totalCheckpoints: allCheckpoints.length,
      totalViolations: totalViolationsCount,
      performance: {
        longTaskCount: perfData.longTaskCount,
        maxFrameGapMs: perfData.maxFrameGap,
        longTasks: perfData.longTasks,
      },
      scenes: sceneSummaries,
      checkpoints: allCheckpoints,
    };
    const reportPath = path.join(reportDir, 'report.json');
    fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2), 'utf-8');
    console.log(`\nSaved full report JSON to: ${reportPath}`);

    // 2. Output summary.txt (strictly <= 40 lines)
    const summaryLines = [
      '================================================================================',
      `QA REPORT SUMMARY — BLOODPULSE WEBSITE (Viewport: ${VIEWPORT.width}x${VIEWPORT.height})`,
      '================================================================================',
      `Checkpoints: 48 total (12 per scene across S1-S4) | Mode: ${isSelfTest ? 'SELF-TEST (INJECTED DEFECTS)' : 'PRODUCTION VERIFICATION'}`,
      `Performance: Long Tasks (>=50ms): ${perfData.longTaskCount} | Max Frame Gap: ${perfData.maxFrameGap}ms (No fps claims)`,
      '--------------------------------------------------------------------------------',
    ];

    for (const sc of sceneSummaries) {
      const statusStr = sc.pass ? '[PASS]' : '[FAIL]';
      summaryLines.push(
        `${statusStr} ${sc.name.padEnd(8)}: 12 checkpoints | Violations: ${sc.violations} | Sheet: sheet-${sc.id}.webp (${sc.sheetSizeKb} KB)`
      );
    }

    summaryLines.push('--------------------------------------------------------------------------------');

    if (totalViolationsCount === 0) {
      summaryLines.push('VIOLATIONS: None (0 total violations across all 48 checkpoints)');
      summaryLines.push('STATUS: ALL SCENES PASSED');
    } else {
      summaryLines.push(`VIOLATIONS: ${totalViolationsCount} violation(s) detected:`);
      const reportedViolations = allCheckpoints
        .filter((c) => c.violations && c.violations.length > 0)
        .flatMap((c) => c.violations.map((v) => `  [${c.scene.toUpperCase()} #${c.checkpoint} p=${c.progress}] ${v.type}: ${v.message}`));

      // Ensure total lines do not exceed 40
      const remainingSlots = 38 - summaryLines.length;
      if (reportedViolations.length > remainingSlots) {
        summaryLines.push(...reportedViolations.slice(0, remainingSlots - 1));
        summaryLines.push(`  ... and ${reportedViolations.length - (remainingSlots - 1)} more violations.`);
      } else {
        summaryLines.push(...reportedViolations);
      }
      summaryLines.push(`STATUS: FAILED (${totalViolationsCount} violations flagged)`);
    }

    summaryLines.push('================================================================================');

    const summaryText = summaryLines.slice(0, 40).join('\n');
    const summaryPath = path.join(reportDir, 'summary.txt');
    fs.writeFileSync(summaryPath, summaryText, 'utf-8');
    console.log(`Saved summary text (Lines: ${summaryLines.length} <= 40) to: ${summaryPath}`);

    console.log('\n--- SUMMARY.TXT PREVIEW ---');
    console.log(summaryText);
    console.log('---------------------------\n');

    const hasFailed = totalViolationsCount > 0 || sceneSummaries.some((s) => !s.pass);
    process.exit(hasFailed ? 1 : 0);
  } catch (err) {
    await cleanup();
    console.error('[QA Report Error]', err);
    process.exit(1);
  }
}

run();
