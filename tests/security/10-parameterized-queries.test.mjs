import fs from 'node:fs';
import path from 'node:path';
import { getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 10 Parameterized queries:
 * N/A check proven by absence: static site has no SQL queries or database queries.
 */
export function runCheck() {
  const filesToScan = [...getSrcFiles(), ...getDistFiles()];
  const sqlPatterns = [
    /\bSELECT\s+.+\s+FROM\s+/i,
    /\bINSERT\s+INTO\s+/i,
    /\bUPDATE\s+.+\s+SET\s+/i,
    /\bDELETE\s+FROM\s+/i,
    /\bDROP\s+TABLE\b/i,
  ];

  let rawQueryMatches = 0;
  for (const f of filesToScan) {
    if (!f.endsWith('.js')) continue;
    const content = fs.readFileSync(f, 'utf-8');
    for (const pat of sqlPatterns) {
      if (pat.test(content)) rawQueryMatches++;
    }
  }

  const pass = rawQueryMatches === 0;

  return {
    id: '10',
    name: 'Parameterized queries',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 SQL statements or raw database queries executed'
      : `Detected SQL queries in client codebase: ${rawQueryMatches} occurrences`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('10-parameterized-queries.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
