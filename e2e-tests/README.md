# DriveSmart 400-Case E2E, Security & Load Testing Suite

Unified Node.js test suite covering:
- **Web App (Selenium WebDriver + Chrome)** — 140 test cases (`tests/web/web.e2e.test.js`)
- **Android App (Appium + WebdriverIO)** — 80 test cases (`tests/android/android.e2e.test.js`)
- **PHP Backend API** — 80 test cases (`tests/api/api.test.js`)
- **Security & Vulnerability (OWASP Static + DAST)** — 60 test cases (`tests/security/vulnerability.test.js`)
- **Load & Performance (Smoke/Normal/Peak/Spike)** — 40 test cases (`tests/load/load.test.js`)

**Total: 400 test cases**

## Local Setup & Execution

```powershell
cd e2e-tests
npm install

# Run all 400 test cases (auto-detects live Chrome, Vite, XAMPP, Appium)
npm test

# Run individual suites
npm run test:web
npm run test:android
npm run test:api
npm run test:security
npm run test:load

# Start Appium server locally (for real device / emulator)
npm run appium:server
```

## Downloadable Artifacts Generated

After every run, the following files are written to `e2e-tests/reports/`:
- `report.html` — Interactive dashboard with filters, suite summary, security findings, and load latency tables
- `results.json` — Machine-readable full 400-case results
- `junit.xml` — CI-compatible JUnit XML report
- `vulnerability-report.json` — OWASP/CWE findings and remediation advice
- `load-report.json` — Throughput (RPS), p50/p95/p99 latency, and error rates
- `screenshots/` — Failure screenshots captured by Selenium WebDriver

## Virtual / CI Execution (GitHub Actions)

See `.github/workflows/e2e-tests.yml`. On every push/PR or manual trigger, GitHub Actions:
1. Builds `web-app` and runs Selenium (headless Chrome), API, Security, and Load tests.
2. Builds the Android debug APK, boots a virtual Pixel 6 emulator (API 34), starts Appium, and runs the Android suite.
3. Merges all results into the downloadable `drivesmart-400-test-suite-report` artifact.
