import fs from 'node:fs';
import path from 'node:path';
import { getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 02 Hide API keys:
 * Applicable check: scan dist and src for exposed high-entropy secrets and API keys.
 */
export function runCheck() {
  const filesToScan = [...getDistFiles(), ...getSrcFiles()];
  const patterns = [
    { name: 'Google API Key', regex: /AIza[0-9A-Za-z-_]{35}/ },
    { name: 'AWS Access Key', regex: /AKIA[0-9A-Z]{16}/ },
    { name: 'OpenAI Secret Key', regex: /sk-[a-zA-Z0-9]{20,}/ },
    { name: 'GitHub Token', regex: /ghp_[a-zA-Z0-9]{36}/ },
    { name: 'Private Key', regex: /-----BEGIN\s+[A-Z\s]+PRIVATE\s+KEY-----/ },
  ];

  const leaks = [];
  for (const f of filesToScan) {
    if (!f.endsWith('.js') && !f.endsWith('.html') && !f.endsWith('.css') && !f.endsWith('.json')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    for (const pat of patterns) {
      if (pat.regex.test(content)) {
        leaks.push({ file: path.basename(f), leakType: pat.name });
      }
    }
  }

  const pass = leaks.length === 0;

  return {
    id: '02',
    name: 'Hide API keys',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 secret patterns or API keys detected across src/ and dist/'
      : `Detected leaked secrets: ${leaks.map((l) => `${l.leakType} in ${l.file}`).join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('02-hide-api-keys.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
