import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getDistFiles } from './common.mjs';

/**
 * 11 Env variables:
 * Applicable check: verify no .env files are exposed in dist/ or committed into repository.
 */
export function runCheck() {
  const distFiles = getDistFiles();
  const distEnvFiles = distFiles.filter((f) => path.basename(f).startsWith('.env'));

  // Check if unignored .env files exist in workspace root
  const rootEntries = fs.readdirSync(ROOT_DIR);
  const committedEnvFiles = rootEntries.filter((f) => f.startsWith('.env') && f !== '.env.example');

  // Verify process.env secret leakage in dist bundle
  const distJs = distFiles.filter((f) => f.endsWith('.js'));
  const leakedEnvVars = [];
  for (const f of distJs) {
    const content = fs.readFileSync(f, 'utf-8');
    if (/process\.env\.(SECRET|PASSWORD|PRIVATE|API_KEY|KEY|TOKEN)/i.test(content)) {
      leakedEnvVars.push(path.basename(f));
    }
  }

  const pass = distEnvFiles.length === 0 && committedEnvFiles.length === 0 && leakedEnvVars.length === 0;

  return {
    id: '11',
    name: 'Env variables',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 .env files in dist/, 0 active .env files in repo, 0 process.env secrets bundled'
      : `Env variable exposure detected: distEnv=${distEnvFiles.length}, rootEnv=${committedEnvFiles.join(',')}, leakedVars=${leakedEnvVars.join(',')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('11-env-variables.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
