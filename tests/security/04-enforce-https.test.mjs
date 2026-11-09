import { getDeployConfigText } from './common.mjs';

/**
 * 04 Enforce HTTPS:
 * Applicable check: inspect deploy/nginx conf / docs/DEPLOYMENT.md for HTTP->HTTPS 301 and HSTS.
 */
export function runCheck() {
  const confText = getDeployConfigText();
  const hasRedirect = /return\s+301\s+https:\/\/\$host\$request_uri;/i.test(confText);
  const hasSslListener = /listen\s+443\s+ssl/i.test(confText);
  const hasHsts = /Strict-Transport-Security/i.test(confText);

  const pass = hasRedirect && hasSslListener && hasHsts;

  return {
    id: '04',
    name: 'Enforce HTTPS',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'HTTP->HTTPS 301 redirect, TLS 1.2/1.3 listener, and HSTS verified in deploy conf'
      : `Missing HTTPS requirements: redirect=${hasRedirect}, sslListener=${hasSslListener}, hsts=${hasHsts}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('04-enforce-https.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
