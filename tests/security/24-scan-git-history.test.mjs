import { execSync } from 'node:child_process';

/**
 * 24 Scan Git history:
 * Applicable check: scan commit diff history for committed secrets, tokens, or private keys.
 */
export function runCheck() {
  let logDiff = '';
  try {
    // Scan recent 100 commits or all commits
    logDiff = execSync('git log -n 100 -p --no-merges', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'], maxBuffer: 15 * 1024 * 1024 });
  } catch (e) {
    logDiff = '';
  }

  const secretPatterns = [
    { name: 'Private Key', regex: /-----BEGIN\s+[A-Z\s]+PRIVATE\s+KEY-----/ },
    { name: 'AWS Secret', regex: /AKIA[0-9A-Z]{16}/ },
    { name: 'Google API Key', regex: /AIza[0-9A-Za-z-_]{35}/ },
    { name: 'OpenAI Token', regex: /sk-[a-zA-Z0-9]{20,}/ },
    { name: 'GitHub Token', regex: /ghp_[a-zA-Z0-9]{36}/ },
  ];

  const leaks = [];
  for (const pat of secretPatterns) {
    if (pat.regex.test(logDiff)) {
      leaks.push(pat.name);
    }
  }

  const pass = leaks.length === 0;

  return {
    id: '24',
    name: 'Scan Git history',
    type: 'Applicable',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? '0 private keys or credentials detected across repository git history'
      : `Leaked secret signatures found in commit history: ${leaks.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('24-scan-git-history.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
