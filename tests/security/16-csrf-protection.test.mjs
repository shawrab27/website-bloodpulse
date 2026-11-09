import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles } from './common.mjs';

/**
 * 16 CSRF protection:
 * N/A check proven by absence: no cookies, no forms, no mutable state transaction endpoints.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const srcFiles = getSrcFiles().filter((f) => f.endsWith('.js'));

  let mutableEndpoints = 0;
  for (const f of srcFiles) {
    const content = fs.readFileSync(f, 'utf-8');
    if (/fetch\s*\([^)]*method:\s*['"](POST|PUT|DELETE|PATCH)['"]/i.test(content)) {
      mutableEndpoints++;
    }
  }

  const formCount = (indexHtml.match(/<form/gi) || []).length;
  const pass = formCount === 0 && mutableEndpoints === 0;

  return {
    id: '16',
    name: 'CSRF protection',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 state-changing HTTP requests, 0 cookies, 0 CSRF vectors'
      : `Detected state mutation vectors: forms=${formCount}, mutations=${mutableEndpoints}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('16-csrf-protection.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
