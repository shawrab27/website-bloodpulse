import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles } from './common.mjs';

/**
 * 06 Server-side validation:
 * N/A check proven by absence: static marketing client has no backend endpoints or form submissions.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const srcFiles = getSrcFiles().filter((f) => f.endsWith('.js'));

  // Ensure no API submission endpoints (POST/PUT/PATCH fetch or XMLHttpRequest)
  let postFetchCount = 0;
  for (const f of srcFiles) {
    const content = fs.readFileSync(f, 'utf-8');
    if (/fetch\s*\([^)]*method:\s*['"](POST|PUT|PATCH|DELETE)['"]/i.test(content)) {
      postFetchCount++;
    }
    if (/new\s+XMLHttpRequest/i.test(content)) {
      postFetchCount++;
    }
  }

  const formCount = (indexHtml.match(/<form/gi) || []).length;
  const pass = formCount === 0 && postFetchCount === 0;

  return {
    id: '06',
    name: 'Server-side validation',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 form submissions and 0 backend mutation endpoints'
      : `Detected client data submission vectors: forms=${formCount}, mutations=${postFetchCount}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('06-server-side-validation.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
