import fs from 'node:fs'
import path from 'node:path'
import { REPORTS_DIR } from '../config/test.config.js'
import { ensureDir } from './helpers.js'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildJUnitXml(results, suiteName = 'DriveSmart E2E Suite') {
  const passed = results.filter((r) => r.status === 'passed').length
  const failed = results.filter((r) => r.status === 'failed').length
  const skipped = results.filter((r) => r.status === 'skipped').length
  const totalTimeSec = (results.reduce((s, r) => s + (r.durationMs || 0), 0) / 1000).toFixed(3)

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<testsuite name="${escapeXml(suiteName)}" tests="${results.length}" failures="${failed}" skipped="${skipped}" time="${totalTimeSec}">`,
  ]

  for (const r of results) {
    const timeSec = ((r.durationMs || 0) / 1000).toFixed(3)
    const className = `${r.suite}.${r.category}`
    if (r.status === 'passed') {
      lines.push(`  <testcase classname="${escapeXml(className)}" name="${escapeXml(`${r.id}: ${r.title}`)}" time="${timeSec}" />`)
    } else if (r.status === 'skipped') {
      lines.push(`  <testcase classname="${escapeXml(className)}" name="${escapeXml(`${r.id}: ${r.title}`)}" time="${timeSec}">`)
      lines.push(`    <skipped message="${escapeXml(r.message)}" />`)
      lines.push('  </testcase>')
    } else {
      lines.push(`  <testcase classname="${escapeXml(className)}" name="${escapeXml(`${r.id}: ${r.title}`)}" time="${timeSec}">`)
      lines.push(`    <failure message="${escapeXml(r.message)}">${escapeXml(r.message)}</failure>`)
      lines.push('  </testcase>')
    }
  }

  lines.push('</testsuite>')
  return lines.join('\n')
}

export function buildHtmlReport({ summary, results, vulnReport, loadReport }) {
  const passPct = summary.total ? ((summary.passed / summary.total) * 100).toFixed(1) : '0.0'
  const suiteRows = Object.entries(summary.bySuite)
    .map(
      ([name, s]) => `
      <tr>
        <td><strong>${escapeHtml(name)}</strong></td>
        <td>${s.total}</td>
        <td class="ok">${s.passed}</td>
        <td class="fail">${s.failed}</td>
        <td class="skip">${s.skipped}</td>
        <td>${s.total ? ((s.passed / s.total) * 100).toFixed(1) : '0.0'}%</td>
      </tr>`
    )
    .join('')

  const vulnRows =
    vulnReport && vulnReport.findings && vulnReport.findings.length
      ? vulnReport.findings
          .map(
            (f) => `
      <tr>
        <td><code>${escapeHtml(f.id)}</code></td>
        <td><span class="sev sev-${escapeHtml(f.severity.toLowerCase())}">${escapeHtml(f.severity)}</span></td>
        <td><code>${escapeHtml(f.cwe)}</code></td>
        <td><code>${escapeHtml(f.target)}</code></td>
        <td>${escapeHtml(f.title)}</td>
        <td>${escapeHtml(f.remediation)}</td>
      </tr>`
          )
          .join('')
      : '<tr><td colspan="6" style="text-align:center;color:#64748b">No vulnerability findings recorded.</td></tr>'

  const loadRows =
    loadReport && loadReport.profiles && loadReport.profiles.length
      ? loadReport.profiles
          .map(
            (p) => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>${escapeHtml(p.level)}</td>
        <td>${p.concurrency}</td>
        <td>${p.totalRequests}</td>
        <td>${p.rps}</td>
        <td>${p.latencyMs.p50} ms</td>
        <td>${p.latencyMs.p95} ms</td>
        <td>${p.latencyMs.p99} ms</td>
        <td class="${p.errorRatePct >= 5 ? 'fail' : 'ok'}">${p.errorRatePct}%</td>
      </tr>`
          )
          .join('')
      : '<tr><td colspan="9" style="text-align:center;color:#64748b">Live load profiles skipped (start Apache/XAMPP and Vite preview to capture live throughput metrics).</td></tr>'

  const caseRows = results
    .map(
      (r) => `
      <tr class="case-row" data-suite="${escapeHtml(r.suite)}" data-status="${escapeHtml(r.status)}">
        <td><code>${escapeHtml(r.id)}</code></td>
        <td>${escapeHtml(r.suite)}</td>
        <td>${escapeHtml(r.category)}</td>
        <td>${escapeHtml(r.title)}</td>
        <td><span class="badge badge-${escapeHtml(r.status)}">${escapeHtml(r.status.toUpperCase())}</span></td>
        <td>${r.durationMs || 0} ms</td>
        <td class="msg">${escapeHtml(r.message)}${r.screenshot ? ` <a href="${escapeHtml(r.screenshot)}" target="_blank">[screenshot]</a>` : ''}</td>
      </tr>`
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DriveSmart E2E, Security & Load Test Report</title>
  <style>
    :root { --bg:#0f172a; --card:#1e293b; --muted:#94a3b8; --text:#f8fafc; --border:#334155; --ok:#22c55e; --fail:#ef4444; --skip:#f59e0b; --accent:#f97316; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background:var(--bg); color:var(--text); line-height:1.45; }
    .container { max-width: 1380px; margin: 0 auto; padding: 28px 20px 60px; }
    header { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:24px; border-bottom:1px solid var(--border); padding-bottom:16px; }
    h1 { margin:0; font-size:1.7rem; }
    h1 span { color:var(--accent); }
    .meta { color:var(--muted); font-size:0.88rem; }
    .cards { display:grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap:14px; margin-bottom:26px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:16px 18px; }
    .card .label { color:var(--muted); font-size:0.8rem; text-transform:uppercase; letter-spacing:.04em; }
    .card .val { font-size:1.9rem; font-weight:700; margin-top:4px; }
    .ok { color:var(--ok); } .fail { color:var(--fail); } .skip { color:var(--skip); }
    section { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:18px 20px; margin-bottom:22px; overflow-x:auto; }
    h2 { margin:0 0 12px; font-size:1.15rem; }
    table { width:100%; border-collapse:collapse; font-size:0.86rem; }
    th, td { text-align:left; padding:9px 10px; border-bottom:1px solid var(--border); vertical-align:top; }
    th { color:var(--muted); font-weight:600; background:#162032; position:sticky; top:0; }
    code { background:#0f172a; padding:2px 6px; border-radius:4px; font-size:0.82rem; color:#fdba74; }
    .badge { padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:700; }
    .badge-passed { background:rgba(34,197,94,.16); color:#4ade80; }
    .badge-failed { background:rgba(239,68,68,.18); color:#f87171; }
    .badge-skipped { background:rgba(245,158,11,.18); color:#fbbf24; }
    .sev { padding:2px 7px; border-radius:4px; font-size:0.72rem; font-weight:700; }
    .sev-critical { background:#7f1d1d; color:#fecaca; }
    .sev-high { background:#9a3412; color:#fed7aa; }
    .sev-medium { background:#854d0e; color:#fef08a; }
    .sev-low { background:#1e3a8a; color:#bfdbfe; }
    .filters { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:12px; }
    select, input[type="search"] { background:#0f172a; color:var(--text); border:1px solid var(--border); border-radius:6px; padding:7px 10px; font-size:0.85rem; }
    .msg { max-width:340px; word-break:break-word; color:#cbd5e1; }
    a { color:#60a5fa; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1><span>DriveSmart</span> Test Execution Report</h1>
        <div class="meta">Generated: ${escapeHtml(summary.generatedAt)} · Total Duration: ${(summary.durationMs / 1000).toFixed(2)}s</div>
      </div>
      <div class="meta">Web (Selenium) · Android (Appium) · API (PHP) · Security (OWASP) · Load</div>
    </header>

    <div class="cards">
      <div class="card"><div class="label">Total Test Cases</div><div class="val">${summary.total}</div></div>
      <div class="card"><div class="label">Passed</div><div class="val ok">${summary.passed}</div></div>
      <div class="card"><div class="label">Failed</div><div class="val fail">${summary.failed}</div></div>
      <div class="card"><div class="label">Skipped</div><div class="val skip">${summary.skipped}</div></div>
      <div class="card"><div class="label">Pass Rate</div><div class="val">${passPct}%</div></div>
      <div class="card"><div class="label">Security Findings</div><div class="val ${vulnReport?.totalFindings ? 'fail' : 'ok'}">${vulnReport?.totalFindings ?? 0}</div></div>
    </div>

    <section>
      <h2>Summary by Suite</h2>
      <table>
        <thead><tr><th>Suite</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Pass Rate</th></tr></thead>
        <tbody>${suiteRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Vulnerability &amp; Security Findings (${vulnReport?.totalFindings ?? 0})</h2>
      <table>
        <thead><tr><th>Test ID</th><th>Severity</th><th>CWE</th><th>Target</th><th>Finding</th><th>Remediation</th></tr></thead>
        <tbody>${vulnRows}</tbody>
      </table>
    </section>

    <section>
      <h2>Load &amp; Performance Profiles (${loadReport?.totalProfiles ?? 0})</h2>
      <table>
        <thead><tr><th>Target</th><th>Level</th><th>Concurrency</th><th>Requests</th><th>RPS</th><th>p50</th><th>p95</th><th>p99</th><th>Error Rate</th></tr></thead>
        <tbody>${loadRows}</tbody>
      </table>
    </section>

    <section>
      <h2>All Test Cases (${results.length})</h2>
      <div class="filters">
        <select id="suiteFilter">
          <option value="all">All Suites</option>
          ${Object.keys(summary.bySuite).map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
        </select>
        <select id="statusFilter">
          <option value="all">All Statuses</option>
          <option value="passed">Passed</option>
          <option value="failed">Failed</option>
          <option value="skipped">Skipped</option>
        </select>
        <input id="searchBox" type="search" placeholder="Search test ID, title, or message..." style="min-width:260px" />
      </div>
      <table>
        <thead><tr><th>ID</th><th>Suite</th><th>Category</th><th>Title</th><th>Status</th><th>Time</th><th>Details</th></tr></thead>
        <tbody id="caseBody">${caseRows}</tbody>
      </table>
    </section>
  </div>
  <script>
    const suiteFilter = document.getElementById('suiteFilter');
    const statusFilter = document.getElementById('statusFilter');
    const searchBox = document.getElementById('searchBox');
    const rows = Array.from(document.querySelectorAll('.case-row'));
    function applyFilter() {
      const s = suiteFilter.value;
      const st = statusFilter.value;
      const q = searchBox.value.trim().toLowerCase();
      for (const row of rows) {
        const matchSuite = s === 'all' || row.dataset.suite === s;
        const matchStatus = st === 'all' || row.dataset.status === st;
        const matchQuery = !q || row.textContent.toLowerCase().includes(q);
        row.style.display = matchSuite && matchStatus && matchQuery ? '' : 'none';
      }
    }
    suiteFilter.addEventListener('change', applyFilter);
    statusFilter.addEventListener('change', applyFilter);
    searchBox.addEventListener('input', applyFilter);
  </script>
</body>
</html>`
}

export function writeAllReports(results, durationMs = 0) {
  ensureDir(REPORTS_DIR)

  const bySuite = {}
  for (const r of results) {
    if (!bySuite[r.suite]) bySuite[r.suite] = { total: 0, passed: 0, failed: 0, skipped: 0 }
    bySuite[r.suite].total++
    bySuite[r.suite][r.status]++
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    durationMs,
    total: results.length,
    passed: results.filter((r) => r.status === 'passed').length,
    failed: results.filter((r) => r.status === 'failed').length,
    skipped: results.filter((r) => r.status === 'skipped').length,
    bySuite,
  }

  const vulnPath = path.join(REPORTS_DIR, 'vulnerability-report.json')
  const loadPath = path.join(REPORTS_DIR, 'load-report.json')
  const vulnReport = fs.existsSync(vulnPath) ? JSON.parse(fs.readFileSync(vulnPath, 'utf8')) : null
  const loadReport = fs.existsSync(loadPath) ? JSON.parse(fs.readFileSync(loadPath, 'utf8')) : null

  fs.writeFileSync(path.join(REPORTS_DIR, 'results.json'), JSON.stringify({ summary, results }, null, 2))
  fs.writeFileSync(path.join(REPORTS_DIR, 'junit.xml'), buildJUnitXml(results))
  fs.writeFileSync(path.join(REPORTS_DIR, 'report.html'), buildHtmlReport({ summary, results, vulnReport, loadReport }))

  return summary
}

// Allow standalone CLI regeneration from existing reports/results.json
if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('generate-report.js')) {
  const resPath = path.join(REPORTS_DIR, 'results.json')
  if (fs.existsSync(resPath)) {
    const data = JSON.parse(fs.readFileSync(resPath, 'utf8'))
    const summary = writeAllReports(data.results || [], data.summary?.durationMs || 0)
    console.log(`Regenerated reports for ${summary.total} test cases in ${REPORTS_DIR}`)
  } else {
    console.error('No reports/results.json found. Run npm test first.')
    process.exit(1)
  }
}
