import path from 'node:path';
import { getDistFiles } from './common.mjs';

/**
 * 23 Exposed files:
 * Applicable check: verify dist/ does NOT contain source maps (*.map), .env, .git, or docs/qa reports.
 */
export function runCheck() {
  const distFiles = getDistFiles();
  const exposed = [];

  for (const f of distFiles) {
    const rel = f.replace(/\\/g, '/');
    const base = path.basename(f);

    if (base.endsWith('.map')) {
      exposed.push(`Source map: ${base}`);
    }
    if (base.startsWith('.env')) {
      exposed.push(`Environment file: ${base}`);
    }
    if (rel.includes('/.git/')) {
      exposed.push(`Git metadata: ${base}`);
    }
    if (rel.includes('/docs/') || rel.includes('/qa/')) {
      exposed.push(`QA/Docs artifact: ${base}`);
    }
  }

  const pass = exposed.length === 0;

  return {
    id: '23',
    name: 'Exposed files',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 exposed sensitive files in dist/ (no source maps, .env, .git, or docs/qa artifacts)'
      : `Sensitive or unneeded files exposed in dist/: ${exposed.join('; ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('23-exposed-files.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
