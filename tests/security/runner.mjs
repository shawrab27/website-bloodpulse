import { runCheck as runSuite } from './27-test-and-report.test.mjs';
import { renderTable } from './common.mjs';

function main() {
  console.log('================================================================================');
  console.log('BLOODPULSE WEBSITE — OWASP & CLOUD SECURITY TEST SUITE (Checks 01-27)');
  console.log('================================================================================\n');

  const suiteResult = runSuite();
  const allResults = [...suiteResult.allChecks, suiteResult];

  const tableStr = renderTable(allResults);
  console.log(tableStr);

  const naChecks = allResults.filter((r) => r.type === 'N/A');
  const appChecks = allResults.filter((r) => r.type === 'Applicable');
  const failed = allResults.filter((r) => !r.pass);
  const passed = allResults.filter((r) => r.pass);

  console.log('\n--------------------------------------------------------------------------------');
  console.log(`TOTAL CHECKS: ${allResults.length}`);
  console.log(`  - N/A Checks (Proven by absence) : ${naChecks.length} (Passed: ${naChecks.filter((c) => c.pass).length})`);
  console.log(`  - Applicable Checks              : ${appChecks.length} (Passed: ${appChecks.filter((c) => c.pass).length}, Failed: ${appChecks.filter((c) => !c.pass).length})`);
  console.log(`OVERALL STATUS: ${failed.length === 0 ? 'ALL CHECKS PASSED [SUCCESS]' : `FAILED (${failed.length} checks failed) [NON-ZERO EXIT]`}`);
  console.log('--------------------------------------------------------------------------------\n');

  if (failed.length > 0) {
    console.error('HONEST FAILURES DETECTED IN CURRENT CODEBASE:');
    for (const f of failed) {
      console.error(`  - [Check ${f.id}] ${f.name}: ${f.details}`);
    }
    console.error('');
    process.exit(1);
  } else {
    process.exit(0);
  }
}

main();
