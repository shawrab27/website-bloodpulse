import fs from 'node:fs';
import path from 'node:path';
import { getDistFiles } from './common.mjs';

/**
 * 20 Debug mode off:
 * Applicable check: inspect production bundle (dist/assets/*.js) for debug flags:
 * ?debug, ?qa_, key-D HUD listener, and console.log statements.
 */
export function runCheck() {
  const distJs = getDistFiles().filter((f) => f.endsWith('.js'));
  const issues = [];

  for (const f of distJs) {
    const content = fs.readFileSync(f, 'utf-8');
    const baseName = path.basename(f);

    const consoleLogs = (content.match(/console\.log\s*\(/g) || []).length;
    const debugFlags = (content.match(/debug=1|\?debug\b/g) || []).length;
    const qaFlags = (content.match(/qa_selftest|\?qa_\w+/g) || []).length;
    const keyDHud = (content.match(/\bKeyD\b/g) || []).length;

    if (consoleLogs > 0) {
      issues.push(`${consoleLogs} console.log() calls in ${baseName}`);
    }
    if (debugFlags > 0) {
      issues.push(`${debugFlags} debug query flag checks in ${baseName}`);
    }
    if (qaFlags > 0) {
      issues.push(`${qaFlags} qa_ test flags in ${baseName}`);
    }
    if (keyDHud > 0) {
      issues.push(`Key-D HUD listener in ${baseName}`);
    }
  }

  const pass = issues.length === 0;

  return {
    id: '20',
    name: 'Debug mode off',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 debug flags (?debug, ?qa_, key-D HUD) and 0 console.log calls in production bundle'
      : `Production bundle contains active debug instrumentation: ${issues.join('; ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('20-debug-mode-off.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
