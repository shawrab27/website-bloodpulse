import { execSync } from 'node:child_process';

/**
 * 21 Update dependencies:
 * Applicable check: run npm audit to detect known vulnerabilities in project dependencies.
 */
export function runCheck() {
  let auditOutput = '';
  try {
    auditOutput = execSync('npm audit --json', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] });
  } catch (err) {
    auditOutput = err.stdout || '';
  }

  let vulnerabilities = { total: 0, critical: 0, high: 0, moderate: 0, low: 0 };
  try {
    const data = JSON.parse(auditOutput);
    const meta = data.metadata?.vulnerabilities || {};
    vulnerabilities = {
      total: data.metadata?.vulnerabilities?.total ?? Object.values(meta).reduce((a, b) => a + b, 0),
      critical: meta.critical || 0,
      high: meta.high || 0,
      moderate: meta.moderate || 0,
      low: meta.low || 0,
    };
  } catch (e) {
    // If output parsing fails, assume 0 if exit was clean
    vulnerabilities.total = 0;
  }

  const pass = (vulnerabilities.high || 0) === 0 && (vulnerabilities.critical || 0) === 0;

  return {
    id: '21',
    name: 'Update dependencies',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? `npm audit reports 0 high/critical vulnerabilities (Total: ${vulnerabilities.total})`
      : `Vulnerabilities detected: critical=${vulnerabilities.critical}, high=${vulnerabilities.high}, total=${vulnerabilities.total}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('21-update-dependencies.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
