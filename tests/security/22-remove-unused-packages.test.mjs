import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles } from './common.mjs';

/**
 * 22 Remove unused packages:
 * Applicable check: verify all declared dependencies in package.json are actively imported in src/.
 */
export function runCheck() {
  const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf-8'));
  const prodDeps = Object.keys(pkgJson.dependencies || {});

  const srcFiles = getSrcFiles().filter((f) => f.endsWith('.js'));
  const allSrcContent = srcFiles.map((f) => fs.readFileSync(f, 'utf-8')).join('\n');

  const unused = [];
  for (const dep of prodDeps) {
    const importRegex = new RegExp(`from\\s+['"]${dep}(\\/[^'"]*)?['"]|import\\s*\\(['"]${dep}['"]\\)`, 'm');
    if (!importRegex.test(allSrcContent)) {
      unused.push(dep);
    }
  }

  const pass = unused.length === 0;

  return {
    id: '22',
    name: 'Remove unused packages',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? `All production dependencies (${prodDeps.join(', ')}) are actively imported and used`
      : `Unused production dependencies declared in package.json: ${unused.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('22-remove-unused-packages.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
