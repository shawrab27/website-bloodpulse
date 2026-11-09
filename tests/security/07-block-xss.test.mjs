import fs from 'node:fs';
import path from 'node:path';
import { getSrcFiles, getDistFiles } from './common.mjs';

/**
 * 07 Block XSS:
 * Applicable check: scan src and dist bundle for dangerous DOM sinks (innerHTML, outerHTML, document.write, eval, Function constructor).
 */
export function runCheck() {
  const distJs = getDistFiles().filter((f) => f.endsWith('.js'));
  const srcJs = getSrcFiles().filter((f) => f.endsWith('.js'));

  const sinks = [
    { name: 'innerHTML', pattern: /\.innerHTML\s*=/g },
    { name: 'outerHTML', pattern: /\.outerHTML\s*=/g },
    { name: 'document.write', pattern: /document\.write(ln)?\s*\(/g },
    { name: 'eval', pattern: /\beval\s*\(/g },
    { name: 'Function constructor', pattern: /new\s+Function\s*\(/g },
  ];

  const violations = [];

  // 1. Scan production dist bundle
  for (const f of distJs) {
    const content = fs.readFileSync(f, 'utf-8');
    for (const sink of sinks) {
      const matches = content.match(sink.pattern);
      if (matches) {
        violations.push({
          target: `dist/${path.basename(f)}`,
          sink: sink.name,
          count: matches.length,
        });
      }
    }
  }

  // 2. Scan src files for exact source locations
  for (const f of srcJs) {
    const content = fs.readFileSync(f, 'utf-8');
    const relPath = path.relative(process.cwd(), f).replace(/\\/g, '/');
    for (const sink of sinks) {
      const matches = content.match(sink.pattern);
      if (matches) {
        violations.push({
          target: relPath,
          sink: sink.name,
          count: matches.length,
        });
      }
    }
  }

  const pass = violations.length === 0;

  return {
    id: '07',
    name: 'Block XSS',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 dangerous sinks (innerHTML, outerHTML, document.write, eval) detected in src and dist'
      : `Detected XSS sinks: ${violations.map((v) => `${v.sink} (${v.count}x in ${v.target})`).join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('07-block-xss.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
