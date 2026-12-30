import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const htmlInputs = Object.fromEntries(
  fs
    .readdirSync(__dirname)
    .filter((file) => file.endsWith('.html'))
    .map((file) => [path.basename(file, '.html'), path.resolve(__dirname, file)])
);

const proxyTarget = process.env.VITE_API_PROXY_TARGET || 'https://bloodpulse-backend.onrender.com';

function enforceDemoModeGuard() {
  return {
    name: 'bloodpulse-demo-mode-guard',
    buildStart() {
      const demoPath = path.resolve(__dirname, 'src/demo/demoData.js');
      if (!fs.existsSync(demoPath)) return;
      const src = fs.readFileSync(demoPath, 'utf8');
      if (/export\s+const\s+DEMO_MODE\s*=\s*true\b/.test(src) || process.env.VITE_DEMO_MODE === 'true') {
        throw new Error('Release build aborted: DEMO_MODE must not be enabled in production builds.');
      }
    },
  };
}

export default defineConfig({
  plugins: [enforceDemoModeGuard()],
  server: {
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        secure: true,
      },
    },
  },
  build: {
    rollupOptions: {
      input: htmlInputs,
    },
  },
});
