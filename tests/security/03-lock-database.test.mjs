import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 03 Lock the database:
 * N/A check proven by absence: no client database drivers, no connection strings.
 */
export function runCheck() {
  const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf-8'));
  const allDeps = Object.keys({ ...pkgJson.dependencies, ...pkgJson.devDependencies });

  const dbDrivers = ['mongodb', 'pg', 'mysql', 'mysql2', 'sqlite3', 'redis', 'ioredis', 'prisma', 'mongoose'];
  const detectedDrivers = allDeps.filter((d) => dbDrivers.includes(d));

  const dbUrlPattern = /\b(mongodb(\+srv)?|postgres(ql)?|mysql|redis):\/\/[^\s'"`]+/i;
  const filesToScan = [...getSrcFiles(), ...getDistFiles()];
  const exposedUrls = [];

  for (const f of filesToScan) {
    if (!f.endsWith('.js') && !f.endsWith('.json')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    if (dbUrlPattern.test(content)) {
      exposedUrls.push(path.basename(f));
    }
  }

  const pass = detectedDrivers.length === 0 && exposedUrls.length === 0;

  return {
    id: '03',
    name: 'Lock the database',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 database drivers and 0 DB connection strings'
      : `Found database references: drivers=${detectedDrivers.join(',')}, files=${exposedUrls.join(',')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('03-lock-database.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
