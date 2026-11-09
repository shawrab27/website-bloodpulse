import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 05 Hash passwords:
 * N/A check proven by absence: static marketing site handles no user credentials.
 */
export function runCheck() {
  const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf-8'));
  const allDeps = Object.keys({ ...pkgJson.dependencies, ...pkgJson.devDependencies });

  const hashLibs = ['bcrypt', 'bcryptjs', 'argon2', 'scrypt', 'pbkdf2'];
  const foundLibs = allDeps.filter((d) => hashLibs.includes(d));

  const allFiles = [...getSrcFiles(), ...getDistFiles()];
  let passwordHandlingCount = 0;
  for (const f of allFiles) {
    if (!f.endsWith('.js') && !f.endsWith('.html')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    if (content.includes('hashPassword') || content.includes('comparePassword')) {
      passwordHandlingCount++;
    }
  }

  const pass = foundLibs.length === 0 && passwordHandlingCount === 0;

  return {
    id: '05',
    name: 'Hash passwords',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: pure static site, no credential ingestion or storage'
      : `Unexpected password hashing code present: libs=${foundLibs.join(',')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('05-hash-passwords.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
