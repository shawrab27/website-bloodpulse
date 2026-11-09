import fs from 'node:fs';
import path from 'node:path';
import { getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 15 Secure cookies:
 * N/A check proven by absence: zero document.cookie usage across codebase and bundle.
 */
export function runCheck() {
  const filesToScan = [...getSrcFiles(), ...getDistFiles()];
  const cookieMatches = [];

  for (const f of filesToScan) {
    if (!f.endsWith('.js') && !f.endsWith('.html')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    if (content.includes('document.cookie')) {
      cookieMatches.push(path.basename(f));
    }
  }

  const pass = cookieMatches.length === 0;

  return {
    id: '15',
    name: 'Secure cookies',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 document.cookie usages across src/ and dist/'
      : `Detected client cookie manipulation in: ${cookieMatches.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('15-secure-cookies.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
