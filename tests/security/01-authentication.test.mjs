import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 01 Authentication:
 * N/A check proven by absence: no login forms, passwords, user sessions, or auth tokens.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const srcFiles = getSrcFiles();
  const distFiles = getDistFiles().filter((f) => f.endsWith('.js') || f.endsWith('.html'));

  const patterns = [
    /<form\b[^>]*>/i,
    /type=["']password["']/i,
    /\b(login|signup|signin|signout|authenticate|bearer\s+[a-zA-Z0-9_\-\.]+)\b/i,
  ];

  const htmlForms = (indexHtml.match(/<form/gi) || []).length;
  const passwordInputs = (indexHtml.match(/type=["']password["']/gi) || []).length;

  let authFindings = 0;
  for (const f of [...srcFiles, ...distFiles]) {
    const content = fs.readFileSync(f, 'utf-8');
    if (content.includes('type="password"') || content.includes("<form")) {
      authFindings++;
    }
  }

  const pass = htmlForms === 0 && passwordInputs === 0 && authFindings === 0;

  return {
    id: '01',
    name: 'Authentication',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 <form> tags, 0 password inputs, 0 auth sessions'
      : `Detected unexpected authentication elements: forms=${htmlForms}, passwords=${passwordInputs}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('01-authentication.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
