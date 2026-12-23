import { writeAllReports } from './generate-report.js'
import { runWebSuite } from '../tests/web/web.e2e.test.js'
import { runAndroidSuite } from '../tests/android/android.e2e.test.js'
import { runApiSuite } from '../tests/api/api.test.js'
import { runSecuritySuite } from '../tests/security/vulnerability.test.js'
import { runLoadSuite } from '../tests/load/load.test.js'

const suiteArg = (process.argv.find((a) => a.startsWith('--suite=')) || '--suite=all').split('=')[1]
const strictExit = process.env.STRICT_EXIT === 'true'

const SUITES = {
  web: { label: 'Web E2E (Selenium)', run: runWebSuite },
  android: { label: 'Android E2E (Appium)', run: runAndroidSuite },
  api: { label: 'API Integration (PHP)', run: runApiSuite },
  security: { label: 'Security & Vulnerability (OWASP)', run: runSecuritySuite },
  load: { label: 'Load & Performance', run: runLoadSuite },
}

const selected = suiteArg === 'all' ? Object.keys(SUITES) : suiteArg.split(',').map((s) => s.trim()).filter((s) => SUITES[s])

if (!selected.length) {
  console.error(`Unknown suite "${suiteArg}". Choose from: all, ${Object.keys(SUITES).join(', ')}`)
  process.exit(1)
}

const startAll = Date.now()
const allResults = []

console.log('============================================================')
console.log(` DriveSmart Test Runner — Suite(s): ${selected.join(', ')}`)
console.log('============================================================')

for (const key of selected) {
  const { label, run } = SUITES[key]
  const t0 = Date.now()
  console.log(`\n▶ Running ${label}...`)
  const results = await run()
  const p = results.filter((r) => r.status === 'passed').length
  const f = results.filter((r) => r.status === 'failed').length
  const s = results.filter((r) => r.status === 'skipped').length
  console.log(`  ✓ Done in ${((Date.now() - t0) / 1000).toFixed(2)}s — Total: ${results.length} | Passed: ${p} | Failed: ${f} | Skipped: ${s}`)
  allResults.push(...results)
}

const totalDurationMs = Date.now() - startAll
const summary = writeAllReports(allResults, totalDurationMs)

console.log('\n============================================================')
console.log(` TOTAL: ${summary.total} | PASSED: ${summary.passed} | FAILED: ${summary.failed} | SKIPPED: ${summary.skipped}`)
console.log(` Duration: ${(totalDurationMs / 1000).toFixed(2)}s`)
console.log(' Reports generated:')
console.log('   - e2e-tests/reports/report.html')
console.log('   - e2e-tests/reports/results.json')
console.log('   - e2e-tests/reports/junit.xml')
console.log('   - e2e-tests/reports/vulnerability-report.json')
console.log('   - e2e-tests/reports/load-report.json')
console.log('============================================================')

if (strictExit && summary.failed > 0) {
  process.exit(1)
}
