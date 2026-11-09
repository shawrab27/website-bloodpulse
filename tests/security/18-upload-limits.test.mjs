import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles } from './common.mjs';

/**
 * 18 Upload limits:
 * N/A check proven by absence: static site does not ingest or process file uploads.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const srcFiles = getSrcFiles();

  const fileInputCount = (indexHtml.match(/type=["']file["']/gi) || []).length;
  let formDataCount = 0;
  for (const f of srcFiles) {
    if (!f.endsWith('.js')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    if (/new\s+FormData/i.test(content)) formDataCount++;
  }

  const pass = fileInputCount === 0 && formDataCount === 0;

  return {
    id: '18',
    name: 'Upload limits',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 <input type="file"> elements and 0 file upload handlers'
      : `Detected file ingestion controls: inputs=${fileInputCount}, formDataHandlers=${formDataCount}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('18-upload-limits.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
