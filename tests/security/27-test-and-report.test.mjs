import { runCheck as c01 } from './01-authentication.test.mjs';
import { runCheck as c02 } from './02-hide-api-keys.test.mjs';
import { runCheck as c03 } from './03-lock-database.test.mjs';
import { runCheck as c04 } from './04-enforce-https.test.mjs';
import { runCheck as c05 } from './05-hash-passwords.test.mjs';
import { runCheck as c06 } from './06-server-side-validation.test.mjs';
import { runCheck as c07 } from './07-block-xss.test.mjs';
import { runCheck as c08 } from './08-log-suspicious-activity.test.mjs';
import { runCheck as c09 } from './09-lock-admin-routes.test.mjs';
import { runCheck as c10 } from './10-parameterized-queries.test.mjs';
import { runCheck as c11 } from './11-env-variables.test.mjs';
import { runCheck as c12 } from './12-rate-limiting.test.mjs';
import { runCheck as c13 } from './13-restrict-cors.test.mjs';
import { runCheck as c14 } from './14-security-headers.test.mjs';
import { runCheck as c15 } from './15-secure-cookies.test.mjs';
import { runCheck as c16 } from './16-csrf-protection.test.mjs';
import { runCheck as c17 } from './17-expiring-reset-links.test.mjs';
import { runCheck as c18 } from './18-upload-limits.test.mjs';
import { runCheck as c19 } from './19-verify-prices.test.mjs';
import { runCheck as c20 } from './20-debug-mode-off.test.mjs';
import { runCheck as c21 } from './21-update-dependencies.test.mjs';
import { runCheck as c22 } from './22-remove-unused-packages.test.mjs';
import { runCheck as c23 } from './23-exposed-files.test.mjs';
import { runCheck as c24 } from './24-scan-git-history.test.mjs';
import { runCheck as c25 } from './25-revoke-leaked-keys.test.mjs';
import { runCheck as c26 } from './26-full-security-review.test.mjs';

/**
 * 27 Test + report:
 * Applicable check: aggregates all 26 checks, produces the summary scorecard, and determines suite exit status.
 */
export function runCheck() {
  const allChecks = [
    c01(), c02(), c03(), c04(), c05(), c06(), c07(), c08(), c09(), c10(),
    c11(), c12(), c13(), c14(), c15(), c16(), c17(), c18(), c19(), c20(),
    c21(), c22(), c23(), c24(), c25(), c26(),
  ];

  const failedChecks = allChecks.filter((c) => !c.pass);
  const passedChecks = allChecks.filter((c) => c.pass);

  const pass = failedChecks.length === 0;

  return {
    id: '27',
    name: 'Test + report',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? `Full security suite PASSED: 26/26 checks satisfied`
      : `Security audit detected ${failedChecks.length} FAIL(s): ${failedChecks.map((f) => `[${f.id}] ${f.name}`).join(', ')}`,
    allChecks,
  };
}

if (process.argv[1] && process.argv[1].endsWith('27-test-and-report.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
