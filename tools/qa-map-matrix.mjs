import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5188;
const CDP_PORT = 9238;
const OUT_DIR = path.resolve('docs/qa/data-r1');

const VIEWPORTS = [
  { name: '1366', width: 1366, height: 800, mobile: false },
  { name: '390', width: 390, height: 844, mobile: true },
];
const THEMES = ['light', 'dark'];

const TARGETS = [
  { slug: 'map-full', urlPath: 'district-map.html', kind: 'map-full' },
  { slug: 'map-lakshmipur', urlPath: 'district-map.html?district=lakshmipur', kind: 'map-district', expectedDistrict: 'Lakshmipur', expectedUpazilas: 5 },
  { slug: 'map-nilphamari', urlPath: 'district-map.html?district=nilphamari', kind: 'map-district', expectedDistrict: 'Nilphamari', expectedUpazilas: 6 },
  { slug: 'near-you', urlPath: 'near-you.html', kind: 'near-you' },
  { slug: 'hospital', urlPath: 'hospital.html', kind: 'hospital' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function connectCdp(url) {
  const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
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
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const server = await preview({
    preview: {
      host: '127.0.0.1',
      port: PORT,
      strictPort: true,
      proxy: {
        '/api': {
          target: 'https://bloodpulse-backend.onrender.com',
          changeOrigin: true,
          secure: true,
        },
      },
    },
    logLevel: 'silent',
  });

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank',
  ]);
  await wait(1600);

  const failures = [];
  const savedFiles = [];

  try {
    for (const target of TARGETS) {
      const url = `http://127.0.0.1:${PORT}/${target.urlPath}`;
      const cdp = await connectCdp(url);

      // Wait for live API + lazy geo JSON to finish loading
      await wait(1200);
      for (let i = 0; i < 40; i++) {
        const st = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const loadingRoles = document.querySelectorAll('[role="status"]').length;
            const mapOverlay = document.querySelector('.bp-map-status');
            const overlayBusy = mapOverlay && !mapOverlay.hidden && /Loading/i.test(mapOverlay.textContent || '');
            return loadingRoles + (overlayBusy ? 1 : 0);
          })()`,
        });
        if (st.result.value === 0) break;
        await wait(400);
      }

      for (const vp of VIEWPORTS) {
        for (const theme of THEMES) {
          await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: vp.width,
            height: vp.height,
            deviceScaleFactor: 1,
            mobile: vp.mobile,
          });

          await cdp.send('Runtime.evaluate', {
            expression: `(() => {
              localStorage.setItem('bp_lang', 'en');
              localStorage.setItem('bp_theme', '${theme}');
              document.documentElement.lang = 'en';
              document.documentElement.setAttribute('data-theme', '${theme}');
              window.scrollTo(0, 0);
            })()`,
          });
          await wait(250);

          const check = await cdp.send('Runtime.evaluate', {
            returnByValue: true,
            expression: `(() => {
              const docW = document.documentElement.scrollWidth;
              const winW = window.innerWidth;
              const docH = Math.min(4800, Math.max(vpH = window.innerHeight, document.documentElement.scrollHeight));
              const bodyText = document.body.innerText || '';
              const nationalPaths = document.querySelectorAll('.bp-map-svg svg path[id]').length;
              const upazilaPaths = document.querySelectorAll('.bp-upazila-path').length;
              const upazilaLabels = document.querySelectorAll('.bp-upazila-label').length;
              const labelTexts = Array.from(document.querySelectorAll('.bp-upazila-label')).map(e => e.textContent.trim());
              const divChip = Array.from(document.querySelectorAll('.bp-badge')).find(el => /Division/i.test(el.textContent));
              const divChipBg = divChip ? getComputedStyle(divChip).backgroundColor : '';
              const divChipBlue = divChip ? divChip.classList.contains('bp-badge--info') : false;
              const noDataVisible = /No public data/i.test(bodyText);
              const mapAttrVisible = /HDX COD-AB/i.test(bodyText) && /CC BY 3\\.0 IGO/i.test(bodyText);
              const hasActiveDonors = /Active donors/i.test(bodyText);
              const hasSearchableDonor = /searchable donor/i.test(bodyText);
              const hasVerifiedWord = /\\bVerified\\b/i.test(bodyText);
              const hasDirectoryAdding = /being added/i.test(bodyText);
              const hasBangla = /[\\u0980-\\u09FF]/.test(document.querySelector('main')?.innerText || '');
              const mapBoxVisible = Boolean(document.querySelector('.bp-map-svg'));
              const mapOverlayHidden = (() => {
                const o = document.querySelector('.bp-map-status');
                return !o || o.hidden || getComputedStyle(o).display === 'none';
              })();
              const mapOverlayBlocks = (() => {
                const o = document.querySelector('.bp-map-status');
                return Boolean(o && getComputedStyle(o).display !== 'none');
              })();
              const svgRect = (() => {
                const svgs = Array.from(document.querySelectorAll('.bp-map-svg svg'));
                const vis = svgs.find(s => s.getBoundingClientRect().width > 100 && getComputedStyle(s.parentElement).display !== 'none');
                if (!vis) return null;
                const r = vis.getBoundingClientRect();
                return { w: Math.round(r.width), h: Math.round(r.height) };
              })();
              const firstPathFill = (() => {
                const p = document.querySelector('.bp-map-svg svg path[id]:not(.is-selected)');
                return p ? getComputedStyle(p).fill : '';
              })();
              const legendNoData = (() => {
                return /No data/i.test(bodyText);
              })();
              return {
                docW, winW, docH,
                overflowX: docW > winW,
                nationalPaths, upazilaPaths, upazilaLabels, labelTexts,
                divChipText: divChip ? divChip.textContent.trim() : '',
                divChipBg, divChipBlue,
                noDataVisible, mapAttrVisible,
                hasActiveDonors, hasSearchableDonor, hasVerifiedWord,
                hasDirectoryAdding, hasBangla,
                mapBoxVisible, mapOverlayHidden, mapOverlayBlocks, svgRect, firstPathFill, legendNoData,
                lead: document.querySelector('.bp-hero__lead')?.textContent?.trim() || '',
              };
            })()`,
          });

          const v = check.result.value;
          const issues = [];
          if (v.overflowX) issues.push(`overflowX ${v.docW}/${v.winW}`);
          if (cdp.errors.length > 0) issues.push(`consoleErrors=${cdp.errors.length}`);
          if (v.hasBangla) issues.push('unexpected Bangla text in main');

          if (target.kind === 'map-full') {
            if (v.nationalPaths !== 64) issues.push(`nationalPaths=${v.nationalPaths}`);
            if (v.mapOverlayBlocks) issues.push('map overlay is visually blocking the map');
            if (!v.svgRect || v.svgRect.w < 150 || v.svgRect.h < 150) issues.push('national map SVG not visible');
            if (v.divChipBlue) issues.push('division chip still uses info blue');
            if (!v.noDataVisible) issues.push('missing "No public data"');
            if (!v.mapAttrVisible) issues.push('missing HDX COD-AB CC BY 3.0 IGO attribution');
            if (v.hasActiveDonors) issues.push('still contains "Active donors"');
            if (v.hasSearchableDonor) issues.push('still contains "searchable donor"');
          } else if (target.kind === 'map-district') {
            if (v.mapOverlayBlocks) issues.push('map overlay is visually blocking the map');
            if (!v.svgRect || v.svgRect.w < 150 || v.svgRect.h < 150) issues.push('district map SVG not visible');
            if (v.upazilaPaths !== target.expectedUpazilas) issues.push(`upazilaPaths=${v.upazilaPaths} expected ${target.expectedUpazilas}`);
            if (v.upazilaLabels !== target.expectedUpazilas) issues.push(`upazilaLabels=${v.upazilaLabels} expected ${target.expectedUpazilas}`);
            if (v.divChipBlue) issues.push('division chip still uses info blue');
            if (!v.noDataVisible) issues.push('missing "No public data"');
            if (!v.mapAttrVisible) issues.push('missing HDX COD-AB attribution');
          } else if (target.kind === 'near-you') {
            if (v.hasVerifiedWord) issues.push('still contains "Verified"');
          } else if (target.kind === 'hospital') {
            if (v.hasVerifiedWord) issues.push('claims "Verified" while empty');
            if (!v.hasDirectoryAdding) issues.push('missing "being added" wording');
          }

          const status = issues.length === 0 ? 'PASS' : 'FAIL';
          if (issues.length > 0) {
            failures.push(`${target.slug}-${vp.name}-${theme}: ${issues.join('; ')}`);
          }

          // Capture full-page screenshot
          await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: vp.width,
            height: v.docH,
            deviceScaleFactor: 1,
            mobile: vp.mobile,
          });
          await wait(200);
          const shot = await cdp.send('Page.captureScreenshot', {
            format: 'png',
            fromSurface: true,
          });
          const outFile = path.join(OUT_DIR, `${target.slug}-${vp.name}-${theme}.png`);
          fs.writeFileSync(outFile, Buffer.from(shot.data, 'base64'));
          savedFiles.push(outFile);

          console.log(
            `[${status}] ${target.slug} | ${vp.name} ${theme} | scrollW=${v.docW}/${v.winW} | h=${v.docH} | paths=${target.kind === 'map-district' ? `${v.upazilaPaths}up/${v.upazilaLabels}lbl` : v.nationalPaths} | divChip=${v.divChipBg}` +
              (issues.length ? ` | ISSUES: ${issues.join('; ')}` : '')
          );
          if (target.kind === 'map-district' && vp.name === '1366' && theme === 'light') {
            console.log(`       Upazila labels: ${v.labelTexts.join(', ')}`);
          }
          if (cdp.errors.length > 0) {
            console.log('       Errors:', cdp.errors);
          }
        }
      }

      cdp.ws.close();
      await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${cdp.tabId}`, { method: 'PUT' }).catch(() => {});
    }
  } finally {
    chrome.kill();
    await server.close();
  }

  console.log(`\nSaved ${savedFiles.length} full-page screenshots to ${OUT_DIR}`);
  if (failures.length > 0) {
    console.error(`\nQA FAILED (${failures.length}):`);
    failures.forEach((f) => console.error('  -', f));
    process.exit(1);
  }
  console.log('\nALL QA CHECKS PASSED!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
