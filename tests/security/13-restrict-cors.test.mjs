import { getDeployConfigText } from './common.mjs';

/**
 * 13 Restrict CORS:
 * Applicable check: verify origin restriction; ensure no wildcard Access-Control-Allow-Origin: * exposing internal resources.
 */
export function runCheck() {
  const confText = getDeployConfigText();
  const hasWildcardCors = /add_header\s+['"]?Access-Control-Allow-Origin['"]?\s+['"]?\*['"]?/i.test(confText);
  const hasCspConnectSelf = /connect-src\s+'self'/i.test(confText);

  const pass = !hasWildcardCors && hasCspConnectSelf;

  return {
    id: '13',
    name: 'Restrict CORS',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? "Origin policy restricted: zero wildcard CORS headers and connect-src 'self' enforced in CSP"
      : `CORS policy violation: wildcardCors=${hasWildcardCors}, connectSrcSelf=${hasCspConnectSelf}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('13-restrict-cors.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
