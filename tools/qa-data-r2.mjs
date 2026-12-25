import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { preview } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5190;
const CDP_PORT = 9240;
const OUT_DIR = path.resolve('docs/qa/data-r2');

const VIEWPORTS = [
  { name: '1366', width: 1366, height: 800, mobile: false },
  { name: '390', width: 390, height: 844, mobile: true },
  { name: '360', width: 360, height: 800, mobile: true },
];
const THEMES = ['light', 'dark'];

const TARGETS = [
  { slug: 'map-full', urlPath: 'district-map.html', kind: 'map-full' },
  { slug: 'map-lakshmipur', urlPath: 'district-map.html?district=lakshmipur', kind: 'map-district', expectedDistrict: 'Lakshmipur', expectedCount: 5, expectAreasWord: false },
  { slug: 'map-dhaka', urlPath: 'district-map.html?district=dhaka', kind: 'map-district', expectedDistrict: 'Dhaka', expectedCount: 7, expectAreasWord: true },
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

      await wait(1200);
      for (let i = 0; i < 40; i++) {
        const st = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `(() => {
            const loadingRoles = document.querySelectorAll('[role="status"]').length;
            const o = document.querySelector('.bp-map-status');
            const overlayBusy = o && getComputedStyle(o).display !== 'none' && /Loading/i.test(o.textContent || '');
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
              const docH = Math.min(5200, Math.max(window.innerHeight, document.documentElement.scrollHeight));
              const mainEl = document.querySelector('main');
              const mainText = mainEl ? mainEl.innerText : '';
              const nationalPaths = document.querySelectorAll('.bp-map-svg svg path[id]').length;
              const selectedDistrictPaths = document.querySelectorAll('.bp-map-svg svg path[id].is-selected').length;
              const areaPaths = document.querySelectorAll('.bp-upazila-path').length;
              const areaLabels = document.querySelectorAll('.bp-upazila-label').length;
              const labelOpacity = (() => {
                const l = document.querySelector('.bp-upazila-label');
                return l ? parseFloat(getComputedStyle(l).opacity) : null;
              })();
              const mapCanvas = document.querySelector('.bp-map-canvas');
              const mapZoom = document.querySelector('.bp-map-zoom');
              const mapHead = document.querySelector('.bp-map-head');
              const overlaps = (a, b) => {
                if (!a || !b) return false;
                const r1 = a.getBoundingClientRect();
                const r2 = b.getBoundingClientRect();
                return !(r1.right <= r2.left + 1 || r1.left >= r2.right - 1 || r1.bottom <= r2.top + 1 || r1.top >= r2.bottom - 1);
              };
              const zoomOverlapsCanvas = overlaps(mapZoom, mapCanvas);
              const headOverlapsCanvas = overlaps(mapHead, mapCanvas);
              const overlay = document.querySelector('.bp-map-status');
              const overlayBlocks = Boolean(overlay && getComputedStyle(overlay).display !== 'none');

              // Dev jargon checks
              const hasApiWord = /\\bAPI\\b/i.test(mainText);
              const hasBbsBoundaries = /BBS boundaries/i.test(mainText);
              const hasAtLeast3 = /at least 3/i.test(mainText);
              const has1to19 = /1–19/.test(mainText);
              const hasAttr = /HDX COD-AB/i.test(mainText) && /CC BY 3\\.0 IGO/i.test(mainText);
              const hasSelectPrompt = /Select a district/i.test(mainText);
              const hasNoData = /No public data/i.test(mainText);
              const badgeText = document.querySelector('.bp-map-head .bp-badge')?.textContent?.trim() || '';

              // Hospital checks
              const beingAddedCount = (mainText.match(/being added/gi) || []).length;
              const hospFilterHidden = (() => {
                const f = document.querySelector('#bp-hosp-query');
                return !f || f.offsetParent === null;
              })();
              const hospTabsHidden = (() => {
                const t = document.querySelector('main [role="tablist"]');
                return !t || t.offsetParent === null;
              })();
              const hasVerifiedWord = /\\bVerified\\b/i.test(mainText);

              // Near You checks
              const howSec = document.getElementById('how-it-works');
              const howTitles = howSec ? Array.from(howSec.querySelectorAll('.bp-card__title')).map(e => e.textContent.trim()) : [];
              const liveCard = Array.from(document.querySelectorAll('main article.bp-card')).find(c =>
                /Live tracking \\+ standby/i.test(c.querySelector('.bp-card__title')?.textContent || '') && !howSec?.contains(c)
              );
              const liveCardBtn = liveCard ? liveCard.querySelector('a') : null;
              const liveCardBtnText = liveCardBtn ? liveCardBtn.textContent.trim() : '';
              const liveCardBtnHref = liveCardBtn ? liveCardBtn.getAttribute('href') : '';
              const webAppHref = document.querySelector('a[href*="bloodpulse-283dc"]')?.getAttribute('href') || '';
              const hasBangla = /[\\u0980-\\u09FF]/.test(mainText);

              return {
                docW, winW, docH,
                overflowX: docW > winW,
                nationalPaths, selectedDistrictPaths,
                areaPaths, areaLabels, labelOpacity,
                zoomOverlapsCanvas, headOverlapsCanvas, overlayBlocks,
                hasApiWord, hasBbsBoundaries, hasAtLeast3, has1to19, hasAttr,
                hasSelectPrompt, hasNoData, badgeText,
                beingAddedCount, hospFilterHidden, hospTabsHidden, hasVerifiedWord,
                howTitles,
                hasLiveCard: Boolean(liveCard),
                liveCardBtnText, liveCardBtnHref, webAppHref,
                hasBangla,
              };
            })()`,
          });

          const v = check.result.value;
          const issues = [];
          if (v.overflowX) issues.push(`overflowX ${v.docW}/${v.winW}`);
          if (cdp.errors.length > 0) issues.push(`consoleErrors=${cdp.errors.length}`);
          if (v.hasBangla) issues.push('unexpected Bangla in main');

          if (target.kind === 'map-full') {
            if (v.nationalPaths !== 64) issues.push(`nationalPaths=${v.nationalPaths}`);
            if (v.selectedDistrictPaths !== 0) issues.push(`selectedDistrictPaths=${v.selectedDistrictPaths} (should be 0 on first load)`);
            if (!v.hasSelectPrompt) issues.push('missing "Select a district" initial prompt');
            if (v.overlayBlocks) issues.push('map overlay blocks canvas');
            if (v.zoomOverlapsCanvas) issues.push('zoom controls overlap map canvas');
            if (v.headOverlapsCanvas) issues.push('map header overlaps map canvas');
            if (v.hasApiWord) issues.push('contains developer word "API"');
            if (v.hasBbsBoundaries) issues.push('contains "BBS boundaries"');
            if (v.hasAtLeast3) issues.push('contains guessed "at least 3"');
            if (v.has1to19) issues.push('contains unverified "1-19" bucket when no data');
            if (!v.hasAttr) issues.push('missing HDX COD-AB CC BY 3.0 IGO attribution');
            if (!v.hasNoData) issues.push('missing "No public data"');
          } else if (target.kind === 'map-district') {
            if (v.overlayBlocks) issues.push('map overlay blocks canvas');
            if (v.zoomOverlapsCanvas) issues.push('zoom controls overlap map canvas');
            if (v.headOverlapsCanvas) issues.push('map header overlaps map canvas');
            if (v.areaPaths !== target.expectedCount) issues.push(`areaPaths=${v.areaPaths} expected ${target.expectedCount}`);
            if (v.areaLabels !== target.expectedCount) issues.push(`areaLabels=${v.areaLabels} expected ${target.expectedCount}`);
            if (target.expectAreasWord && !/\bareas\b/i.test(v.badgeText)) issues.push(`badge="${v.badgeText}" should say "areas"`);
            if (!target.expectAreasWord && !/\bupazilas\b/i.test(v.badgeText)) issues.push(`badge="${v.badgeText}" should say "upazilas"`);
            if (v.hasApiWord) issues.push('contains developer word "API"');
            if (v.hasBbsBoundaries) issues.push('contains "BBS boundaries"');
            if (vp.mobile && v.labelOpacity !== 0) issues.push(`mobile unzoomed labelOpacity=${v.labelOpacity} (should be 0 for clean tap/zoom labels)`);
          } else if (target.kind === 'hospital') {
            if (v.beingAddedCount !== 1) issues.push(`beingAddedCount=${v.beingAddedCount} (must be exactly 1)`);
            if (!v.hospFilterHidden) issues.push('hospital search/filters visible while empty');
            if (!v.hospTabsHidden) issues.push('hospital tabs visible while empty');
            if (v.hasVerifiedWord) issues.push('hospital contains "Verified" while empty');
          } else if (target.kind === 'near-you') {
            if (v.hasVerifiedWord) issues.push('near-you contains "Verified"');
            if (v.howTitles.length !== 3) issues.push(`howTitles.length=${v.howTitles.length} expected 3`);
            if (v.howTitles.some((t) => /live tracking|standby/i.test(t))) issues.push('Live tracking + standby still inside How BloodPulse works');
            if (!v.howTitles[0]?.startsWith('1.') || !v.howTitles[1]?.startsWith('2.') || !v.howTitles[2]?.startsWith('3.')) {
              issues.push(`steps not numbered 1,2,3: ${JSON.stringify(v.howTitles)}`);
            }
            if (!v.hasLiveCard) issues.push('missing separate "Live tracking + standby" card');
            if (v.liveCardBtnText !== 'Open in app') issues.push(`live card button="${v.liveCardBtnText}" expected "Open in app"`);
            if (!v.liveCardBtnHref || v.liveCardBtnHref !== v.webAppHref) {
              issues.push(`live card href="${v.liveCardBtnHref}" != "${v.webAppHref}"`);
            }
          }

          const status = issues.length === 0 ? 'PASS' : 'FAIL';
          if (issues.length > 0) failures.push(`${target.slug}-${vp.name}-${theme}: ${issues.join('; ')}`);

          await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: vp.width,
            height: v.docH,
            deviceScaleFactor: 1,
            mobile: vp.mobile,
          });
          await wait(200);
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
          const outFile = path.join(OUT_DIR, `${target.slug}-${vp.name}-${theme}.png`);
          fs.writeFileSync(outFile, Buffer.from(shot.data, 'base64'));
          savedFiles.push(outFile);

          console.log(
            `[${status}] ${target.slug.padEnd(14)} | ${vp.name.padEnd(4)} ${theme.padEnd(5)} | scrollW=${v.docW}/${v.winW} | h=${v.docH}` +
              (target.kind === 'map-district' ? ` | badge="${v.badgeText}"` : '') +
              (target.kind === 'hospital' ? ` | beingAdded=${v.beingAddedCount}` : '') +
              (issues.length ? ` | ISSUES: ${issues.join('; ')}` : '')
          );
          if (cdp.errors.length > 0) console.log('       Errors:', cdp.errors);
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
