import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];
  let safePath = path.normalize(path.join(ROOT, urlPath === '/' ? '/map-preview.html' : urlPath));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*'
    });
    fs.createReadStream(safePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const targetUrl = `http://127.0.0.1:${port}/map-preview.html`;
  console.log(`Preview server running at: ${targetUrl}`);

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const rawPng = path.join(ROOT, 'docs', 'qa', 'track-c', 'temp-screenshot.png');
  const outWebp = path.join(ROOT, 'docs', 'qa', 'track-c', 'map-preview.webp');

  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1200,1180',
    '--virtual-time-budget=3000',
    `--screenshot=${rawPng}`,
    targetUrl
  ];

  console.log('Capturing screenshot with headless Chrome...');
  execFile(chromePath, args, async (err) => {
    server.close();
    if (err) {
      console.error('Failed to capture screenshot with Chrome:', err);
      process.exit(1);
    }

    if (!fs.existsSync(rawPng)) {
      console.error('Screenshot file was not generated!');
      process.exit(1);
    }

    console.log('Converting screenshot to optimized small WebP with sharp...');
    await sharp(rawPng)
      .webp({ quality: 85, effort: 6 })
      .toFile(outWebp);

    fs.unlinkSync(rawPng);

    const stat = fs.statSync(outWebp);
    console.log(`Saved small webp: ${outWebp} (${(stat.size / 1024).toFixed(2)} KB, ${stat.size} bytes)`);
  });
});
