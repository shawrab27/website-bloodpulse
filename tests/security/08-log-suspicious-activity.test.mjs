import { getDeployConfigText } from './common.mjs';

/**
 * 08 Log suspicious activity:
 * Applicable check: verify access logging and error logging in deploy/nginx configuration.
 */
export function runCheck() {
  const confText = getDeployConfigText();
  const hasAccessLog = /access_log\s+[^\s;]+/i.test(confText);
  const hasErrorLog = /error_log\s+[^\s;]+\s+warn/i.test(confText);

  const pass = hasAccessLog && hasErrorLog;

  return {
    id: '08',
    name: 'Log suspicious activity',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Nginx access_log and error_log (level: warn) configured in deployment specification'
      : `Missing server logging: accessLog=${hasAccessLog}, errorLogWarn=${hasErrorLog}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('08-log-suspicious-activity.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
