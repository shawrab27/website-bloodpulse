import { runCheck as checkApiKeys } from './02-hide-api-keys.test.mjs';
import { runCheck as checkGitHistory } from './24-scan-git-history.test.mjs';

/**
 * 25 Revoke leaked keys:
 * Applicable check: confirm that any leaked keys identified in repository or history are revoked.
 */
export function runCheck() {
  const apiCheck = checkApiKeys();
  const gitCheck = checkGitHistory();

  const hasLeakedKeys = !apiCheck.pass || !gitCheck.pass;

  // If no keys are leaked, none require revocation
  const pass = !hasLeakedKeys;

  return {
    id: '25',
    name: 'Revoke leaked keys',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 active or historical leaked API keys identified; no revocation actions required'
      : 'Unrevoked secrets identified in codebase or git history requiring immediate revocation',
  };
}

if (process.argv[1] && process.argv[1].endsWith('25-revoke-leaked-keys.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
