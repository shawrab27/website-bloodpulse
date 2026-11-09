import { getDeployConfigText } from './common.mjs';

/**
 * 14 Security headers:
 * Applicable check: verify required OWASP security headers in deploy config.
 */
export function runCheck() {
  const confText = getDeployConfigText();
  const requiredHeaders = [
    { name: 'X-Frame-Options', regex: /X-Frame-Options\s+["'](DENY|SAMEORIGIN)["']/i },
    { name: 'X-Content-Type-Options', regex: /X-Content-Type-Options\s+["']nosniff["']/i },
    { name: 'X-XSS-Protection', regex: /X-XSS-Protection\s+["']1;\s*mode=block["']/i },
    { name: 'Referrer-Policy', regex: /Referrer-Policy\s+["'][^"']+["']/i },
    { name: 'Strict-Transport-Security', regex: /Strict-Transport-Security\s+["']max-age=\d+/i },
    { name: 'Content-Security-Policy', regex: /Content-Security-Policy\s+["'][^"']+["']/i },
  ];

  const missing = [];
  for (const hdr of requiredHeaders) {
    if (!hdr.regex.test(confText)) {
      missing.push(hdr.name);
    }
  }

  const pass = missing.length === 0;

  return {
    id: '14',
    name: 'Security headers',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'All 6 critical headers (HSTS, CSP, XFO, XCTO, XXSSP, Referrer-Policy) configured in deploy conf'
      : `Missing security headers in deploy config: ${missing.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('14-security-headers.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
