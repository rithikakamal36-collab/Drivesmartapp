import fs from 'node:fs'
import path from 'node:path'
import { CONFIG, REPORTS_DIR } from '../../config/test.config.js'
import {
  assert,
  createTestCollector,
  ensureDir,
  httpRequest,
  isUrlReachable,
  padId,
  percentile,
} from '../../scripts/helpers.js'

async function runLoadProfile({ url, method = 'GET', body = null, concurrency = 10, durationMs = 2000 }) {
  const latencies = []
  const statusCounts = {}
  let totalBytes = 0
  let errors = 0
  const deadline = Date.now() + durationMs
  const start = Date.now()

  async function worker() {
    while (Date.now() < deadline) {
      const res = await httpRequest(url, { method, body, timeoutMs: 5000 })
      latencies.push(res.durationMs)
      totalBytes += res.bytes
      statusCounts[res.status] = (statusCounts[res.status] || 0) + 1
      if (res.error || res.status === 0 || res.status >= 500) {
        errors++
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()))
  const elapsedSec = Math.max(0.001, (Date.now() - start) / 1000)
  const sorted = [...latencies].sort((a, b) => a - b)
  const sum = sorted.reduce((acc, v) => acc + v, 0)
  const total = sorted.length

  return {
    url,
    method,
    concurrency,
    durationMs: Date.now() - start,
    totalRequests: total,
    errors,
    errorRatePct: total ? Number(((errors / total) * 100).toFixed(2)) : 0,
    rps: Number((total / elapsedSec).toFixed(2)),
    throughputKBps: Number(((totalBytes / 1024) / elapsedSec).toFixed(2)),
    latencyMs: {
      min: Number((sorted[0] || 0).toFixed(2)),
      avg: Number((total ? sum / total : 0).toFixed(2)),
      p50: Number(percentile(sorted, 50).toFixed(2)),
      p95: Number(percentile(sorted, 95).toFixed(2)),
      p99: Number(percentile(sorted, 99).toFixed(2)),
      max: Number((sorted[sorted.length - 1] || 0).toFixed(2)),
    },
    statusCounts,
  }
}

export async function runLoadSuite() {
  const collector = createTestCollector('load-perf')
  const liveApi = await isUrlReachable(`${CONFIG.apiBaseUrl}/get_tests.php`, 1500)
  const liveWeb = await isUrlReachable(CONFIG.webBaseUrl, 1500)
  const profiles = []

  const endpoints = [
    { name: 'get_tests.php', target: 'api', url: `${CONFIG.apiBaseUrl}/get_tests.php`, method: 'GET' },
    { name: 'get_questions.php', target: 'api', url: `${CONFIG.apiBaseUrl}/get_questions.php`, method: 'GET' },
    { name: 'admin_get_bookings.php', target: 'api', url: `${CONFIG.apiBaseUrl}/admin_get_bookings.php`, method: 'GET' },
    { name: 'login.php (POST)', target: 'api', url: `${CONFIG.apiBaseUrl}/login.php`, method: 'POST', body: { email: 'load@test.com', password: 'wrong' } },
    { name: 'Web App Landing (/)', target: 'web', url: `${CONFIG.webBaseUrl}/`, method: 'GET' },
  ]

  const concurrencyLevels = [
    { label: 'Smoke', concurrency: 5, durationMs: 1000, maxP95: 1500 },
    { label: 'Normal', concurrency: 10, durationMs: 1200, maxP95: 2000 },
    { label: 'Peak', concurrency: Math.min(25, CONFIG.loadConcurrency + 5), durationMs: 1500, maxP95: 3000 },
    { label: 'Spike', concurrency: Math.min(40, CONFIG.loadConcurrency * 2), durationMs: 1200, maxP95: 4000 },
  ]

  let idx = 1
  const nextId = () => padId('TC-LOAD', idx++)

  // 5 endpoints x 4 concurrency levels x 2 SLA assertions = 40 load test cases!
  for (const ep of endpoints) {
    for (const lvl of concurrencyLevels) {
      let cachedProfile = null
      const ensureProfile = async () => {
        if (cachedProfile) return cachedProfile
        const isLive = ep.target === 'web' ? liveWeb : liveApi
        if (!isLive) return null
        cachedProfile = await runLoadProfile({
          url: ep.url,
          method: ep.method,
          body: ep.body || null,
          concurrency: lvl.concurrency,
          durationMs: lvl.durationMs,
        })
        profiles.push({ name: ep.name, level: lvl.label, ...cachedProfile })
        return cachedProfile
      }

      collector.add(nextId(), `Load-${lvl.label}`, `${ep.name} [${lvl.label} c=${lvl.concurrency}] p95 latency <= ${lvl.maxP95}ms`, async () => {
        const p = await ensureProfile()
        if (!p) return { skipped: true, reason: `Live ${ep.target} server not running` }
        assert(p.latencyMs.p95 <= lvl.maxP95, `p95 ${p.latencyMs.p95}ms exceeded SLA ${lvl.maxP95}ms`)
        return { note: `RPS=${p.rps} p50=${p.latencyMs.p50}ms p95=${p.latencyMs.p95}ms p99=${p.latencyMs.p99}ms` }
      })

      collector.add(nextId(), `Load-${lvl.label}`, `${ep.name} [${lvl.label} c=${lvl.concurrency}] error rate < 5%`, async () => {
        const p = await ensureProfile()
        if (!p) return { skipped: true, reason: `Live ${ep.target} server not running` }
        assert(p.errorRatePct < 5, `Error rate ${p.errorRatePct}% exceeded 5% (${p.errors}/${p.totalRequests})`)
        return { note: `${p.totalRequests} reqs, ${p.errors} errors (${p.errorRatePct}%)` }
      })
    }
  }

  const results = await collector.runAll()

  ensureDir(REPORTS_DIR)
  const report = {
    generatedAt: new Date().toISOString(),
    liveApi,
    liveWeb,
    totalProfiles: profiles.length,
    profiles,
  }
  fs.writeFileSync(path.join(REPORTS_DIR, 'load-report.json'), JSON.stringify(report, null, 2))

  return results
}
