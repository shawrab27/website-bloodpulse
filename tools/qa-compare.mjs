import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createServer } from 'vite';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5181;
const OUT_DIR = path.resolve('docs/qa/compare');

const PAGES = [
  {
    slug: 'give',
    file: 'give.html',
    desktop: 'docs/design-ref/desktop screen/r02_normal_donor_form_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r02_home_i_want_to_give_choice_page_mobile/screen.png',
  },
  {
    slug: 'thalassemia',
    file: 'thalassemia.html',
    desktop: 'docs/design-ref/desktop screen/r03_thalassemia_overview_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r03_home_thalassemia_page_mobile/screen.png',
  },
  {
    slug: 'dengue',
    file: 'dengue.html',
    desktop: 'docs/design-ref/desktop screen/r04_dengue_overview_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r04_home_dengue_page_mobile/screen.png',
  },
  {
    slug: 'health',
    file: 'health.html',
    desktop: 'docs/design-ref/desktop screen/r12_health_hub_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r12_health_hub_mobile/screen.png',
  },
  {
    slug: 'near-you',
    file: 'near-you.html',
    desktop: 'docs/design-ref/desktop screen/r11_near_you_main_page_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r11_near_you_main_page_mobile/screen.png',
  },
  {
    slug: 'district-map',
    file: 'district-map.html',
    desktop: 'docs/design-ref/desktop screen/r09_district_map_overview_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r09_home_number_strip_map_popup_64_districts_map_mobile/screen.png',
  },
  {
    slug: 'hospital',
    file: 'hospital.html',
    desktop: 'docs/design-ref/desktop screen/r08_hospital_ambulance_hospitals_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r08_home_hospital_ambulance_hospitals_mobile/screen.png',
  },
  {
    slug: 'poster',
    file: 'poster.html',
    desktop: 'docs/design-ref/desktop screen/r06_make_a_poster_design_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r06_home_make_a_poster_design_mobile/screen.png',
  },
  {
    slug: 'family-shield',
    file: 'family-shield.html',
    desktop: 'docs/design-ref/desktop screen/r07_family_shield_intro_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r07_home_family_shield_intro_mobile/screen.png',
  },
  {
    slug: 'pulseai',
    file: 'pulseai.html',
    desktop: 'docs/design-ref/desktop screen/r05_pulseai_signed_out_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r05_home_pulseai_signed_out_mobile/screen.png',
  },
  {
    slug: 'play',
    file: 'play.html',
    desktop: 'docs/design-ref/desktop screen/r13_play_and_learn_quizzes_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r13_play_and_learn_quizzes_mobile/screen.png',
  },
  { slug: '404', file: '404.html', desktop: null, phone: null },
  {
    slug: 'stories',
    file: 'stories.html',
    desktop: 'docs/design-ref/desktop screen/r15_stories_main_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r15_stories_main_mobile/screen.png',
  },
  { slug: 'safety', file: 'safety.html', desktop: null, phone: null },
  {
    slug: 'privacy',
    file: 'privacy.html',
    desktop: 'docs/design-ref/desktop screen/r17_account_menu_privacy_policy_desktop/screen.png',
    phone: 'docs/design-ref/phone screen/r17_account_menu_privacy_policy_mobile/screen.png',
  },
  { slug: 'terms', file: 'terms.html', desktop: null, phone: null },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function connectCdp(url) {
  const res = await fetch(`http://127.0.0.1:9231/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  const tab = await res.json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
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
  return { ws, send, tabId: tab.id };
}

async function makeSideBySide(designPath, buildBuf, outPath) {
  if (!designPath || !fs.existsSync(designPath)) {
    await sharp(buildBuf).png().toFile(outPath);
    return;
  }
  const dMeta = await sharp(designPath).metadata();
  const bMeta = await sharp(buildBuf).metadata();
  const gap = 8;
  const totalW = dMeta.width + gap + bMeta.width;
  const totalH = Math.max(dMeta.height, bMeta.height);

  await sharp({
    create: {
      width: totalW,
      height: totalH,
      channels: 4,
      background: { r: 220, g: 210, b: 210, alpha: 1 },
    },
  })
    .composite([
      { input: designPath, left: 0, top: 0 },
      { input: buildBuf, left: dMeta.width + gap, top: 0 },
    ])
    .png()
    .toFile(outPath);
}

async function run() {
  const filterArg = process.argv.slice(2);
  const targets = filterArg.length > 0 ? PAGES.filter((p) => filterArg.includes(p.slug) || filterArg.includes(p.file)) : PAGES;

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const server = await createServer({
    server: { host: '127.0.0.1', port: PORT, strictPort: true },
    logLevel: 'silent',
  });
  await server.listen();

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9231',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'about:blank',
  ]);
  await wait(1500);

  const entries = [];

  try {
    for (const page of targets) {
      const url = `http://127.0.0.1:${PORT}/${page.file}`;
      const cdp = await connectCdp(url);
      await wait(800);

      for (const mode of [
        { key: 'desktop', width: 1440, height: 900, ref: page.desktop },
        { key: 'phone', width: 390, height: 844, ref: page.phone },
      ]) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: mode.width,
          height: mode.height,
          deviceScaleFactor: 1,
          mobile: mode.width <= 480,
        });
        await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            localStorage.setItem('bp_lang', 'en');
            localStorage.setItem('bp_theme', 'light');
            localStorage.setItem('bp_text_size', '100');
            document.documentElement.lang = 'en';
            document.documentElement.setAttribute('data-theme', 'light');
            document.documentElement.style.fontSize = '100%';
            window.scrollTo(0, 0);
          })()`,
        });
        await wait(250);

        const metrics = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `({ h: Math.max(document.documentElement.scrollHeight, ${mode.height}) })`,
        });
        const fullH = Math.min(metrics.result.value.h, 8000);

        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: mode.width, height: fullH, scale: 1 },
        });
        const buildBuf = Buffer.from(shot.data, 'base64');
        const outName = `${page.slug}-${mode.width}.png`;
        await makeSideBySide(mode.ref, buildBuf, path.join(OUT_DIR, outName));
        console.log(`Saved ${outName} (${mode.ref ? 'side-by-side' : 'build-only'})`);
        entries.push({ slug: page.slug, width: mode.width, outName, hasRef: Boolean(mode.ref) });
      }

      cdp.ws.close();
      await fetch(`http://127.0.0.1:9231/json/close/${cdp.tabId}`, { method: 'PUT' }).catch(() => {});
    }
  } finally {
    chrome.kill();
    await server.close();
  }

  // Generate index.html from all existing PNGs in OUT_DIR
  const allPngs = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.png')).sort();
  const cardsHtml = allPngs
    .map(
      (f) =>
        `<article class="card"><h2>${f}</h2><a href="./${f}" target="_blank"><img src="./${f}" alt="${f}" loading="lazy" /></a></article>`
    )
    .join('\n');

  fs.writeFileSync(
    path.join(OUT_DIR, 'index.html'),
    `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>BloodPulse Side-by-Side Design vs Build</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; background: #fff8f7; color: #1f1a1a; }
  h1 { margin-bottom: 8px; }
  p { color: #514345; margin-bottom: 24px; }
  .grid { display: grid; gap: 24px; }
  .card { background: #fff; border: 1px solid #d6c2c4; border-radius: 12px; padding: 16px; }
  .card h2 { margin: 0 0 12px; font-size: 16px; }
  img { max-width: 100%; height: auto; display: block; border: 1px solid #eee; }
</style>
</head>
<body>
  <h1>BloodPulse — Design (Left) vs Build (Right)</h1>
  <p>Generated by tools/qa-compare.mjs. Pages without a design frame show the build only.</p>
  <div class="grid">${cardsHtml}</div>
</body>
</html>`
  );

  console.log(`Updated ${path.join(OUT_DIR, 'index.html')} with ${allPngs.length} images.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
