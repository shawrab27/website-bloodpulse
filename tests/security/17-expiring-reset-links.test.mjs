import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles } from './common.mjs';

/**
 * 17 Expiring reset links:
 * N/A check proven by absence: static marketing site does not implement password reset flows.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const srcFiles = getSrcFiles();

  const resetPattern = /\b(password[_-]?reset|forgot[_-]?password|reset[_-]?token)\b/i;
  const matches = [];

  if (resetPattern.test(indexHtml)) matches.push('index.html');
  for (const f of srcFiles) {
    if (!f.endsWith('.js')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    if (resetPattern.test(content)) matches.push(path.basename(f));
  }

  const pass = matches.length === 0;

  return {
    id: '17',
    name: 'Expiring reset links',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 password reset or recovery workflows'
      : `Detected password recovery references in: ${matches.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('17-expiring-reset-links.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
