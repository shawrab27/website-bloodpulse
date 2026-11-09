import { getDeployConfigText } from './common.mjs';

/**
 * 12 Rate limiting:
 * Applicable check: inspect deploy/nginx conf for rate limiting (limit_req_zone, limit_req, or Cloudflare rate limit directives).
 */
export function runCheck() {
  const confText = getDeployConfigText();
  const hasLimitReqZone = /limit_req_zone\b/i.test(confText);
  const hasLimitReq = /limit_req\b/i.test(confText);

  const pass = hasLimitReqZone && hasLimitReq;

  return {
    id: '12',
    name: 'Rate limiting',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Rate limiting directives (limit_req_zone, limit_req) configured in deploy config'
      : 'Rate limiting is NOT configured in deployment configuration (missing limit_req_zone / limit_req in Nginx conf)',
  };
}

if (process.argv[1] && process.argv[1].endsWith('12-rate-limiting.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
