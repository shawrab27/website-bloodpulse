import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 09 Lock admin routes:
 * N/A check proven by absence: static marketing site has no administrative portals or privileged routes.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const filesToScan = [...getSrcFiles(), ...getDistFiles()];

  const adminPattern = /["'](\/(admin|dashboard|manage|control-panel)[a-zA-Z0-9_\-\/]*)["']/i;
  const exposedAdminRoutes = [];

  if (adminPattern.test(indexHtml)) {
    exposedAdminRoutes.push('index.html');
  }

  for (const f of filesToScan) {
    if (!f.endsWith('.js') && !f.endsWith('.html')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    if (adminPattern.test(content)) {
      exposedAdminRoutes.push(path.basename(f));
    }
  }

  const pass = exposedAdminRoutes.length === 0;

  return {
    id: '09',
    name: 'Lock admin routes',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 administrative routes or control panels defined'
      : `Detected privileged route paths in: ${exposedAdminRoutes.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('09-lock-admin-routes.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
