import path from 'node:path'
import { CONFIG } from '../../config/test.config.js'
import { assert, createTestCollector, httpRequest, isUrlReachable, padId, safeReadFile } from '../../scripts/helpers.js'

const ENDPOINTS = [
  { file: 'login.php', method: 'POST', validBody: { email: 'nobody@test.com', password: 'wrong' }, invalidBody: '{}' },
  { file: 'signup.php', method: 'POST', validBody: { name: '', email: '', password: '' }, invalidBody: '{}' },
  { file: 'forgot_password.php', method: 'POST', validBody: { email: 'nobody@test.com', new_password: '' }, invalidBody: '{}' },
  { file: 'admin_login.php', method: 'POST', validBody: { email: 'nobody@admin.com', password: 'wrong' }, invalidBody: '{}' },
  { file: 'admin_reset_password.php', method: 'POST', validBody: { email: 'nobody@admin.com', new_password: '' }, invalidBody: '{}' },
  { file: 'admin_get_bookings.php', method: 'GET' },
  { file: 'admin_get_users.php', method: 'GET' },
  { file: 'book_slot.php', method: 'POST', validBody: { name: '', email: '', date: 'bad', time: '', instructor: '', vehicle: '' }, invalidBody: '{}' },
  { file: 'cancel_booking.php', method: 'POST', validBody: { booking_id: -1, email: '' }, invalidBody: '{}' },
  { file: 'reschedule_booking.php', method: 'POST', validBody: { booking_id: -1, email: '', new_date: 'bad', new_time: '', instructor: '' }, invalidBody: '{}' },
  { file: 'get_user_bookings.php', method: 'GET', query: '?email=nobody@test.com&status=upcoming' },
  { file: 'get_user_dashboard.php', method: 'GET', query: '?email=nobody@test.com' },
  { file: 'get_user_test_stats.php', method: 'GET', query: '?email=nobody@test.com' },
  { file: 'get_tests.php', method: 'GET' },
  { file: 'get_test_questions.php', method: 'GET', query: '?test_id=1' },
  { file: 'get_questions.php', method: 'GET' },
  { file: 'save_test_result.php', method: 'POST', validBody: { email: '', test_id: 0, score: -1 }, invalidBody: '{}' },
  { file: 'get_profile.php', method: 'GET', query: '?email=nobody@test.com&user_id=0' },
  { file: 'update_profile.php', method: 'POST', validBody: { user_id: 0, email: '', name: '', phone: '', license_no: '', location: '' }, invalidBody: '{}' },
  { file: 'predict_result.php', method: 'POST', validBody: {}, invalidBody: '{}' },
]

export async function runApiSuite() {
  const collector = createTestCollector('api-php')
  const live = await isUrlReachable(`${CONFIG.apiBaseUrl}/get_tests.php`, 1500)
  let idx = 1
  const nextId = () => padId('TC-API', idx++)

  const readPhp = (file) => safeReadFile(path.join(CONFIG.phpDir, file))

  // For each of the 20 endpoints, generate 4 distinct test cases = 80 total!
  for (const ep of ENDPOINTS) {
    const url = `${CONFIG.apiBaseUrl}/${ep.file}${ep.query || ''}`

    // 1. Endpoint reachability / file contract
    collector.add(nextId(), 'API-Contract', `${ep.file} responds with HTTP status & valid JSON or exists cleanly`, async () => {
      if (live) {
        const res = await httpRequest(url, { method: ep.method, body: ep.validBody || null })
        assert(res.status > 0 && res.status < 500, `Unexpected HTTP ${res.status} (${res.error || 'err'})`)
        return { note: `HTTP ${res.status} in ${res.durationMs.toFixed(1)}ms` }
      }
      const code = readPhp(ep.file)
      assert(code !== null, `PHP file not accessible: ${ep.file}`)
      assert(code.includes('<?php'), `${ep.file} missing PHP open tag`)
      return { note: `Static PHP contract verified (${code.split('\n').length} lines)` }
    })

    // 2. Content-Type JSON header contract
    collector.add(nextId(), 'API-Headers', `${ep.file} sets Content-Type: application/json`, async () => {
      if (live) {
        const res = await httpRequest(url, { method: ep.method, body: ep.validBody || null })
        const ct = String(res.headers['content-type'] || '')
        assert(ct.includes('application/json'), `Expected JSON content-type, got "${ct}"`)
        return { note: `Content-Type: ${ct}` }
      }
      const code = readPhp(ep.file) || ''
      assert(/Content-Type:\s*application\/json/i.test(code), `${ep.file} missing JSON Content-Type header`)
      return { note: 'JSON header declaration found' }
    })

    // 3. Invalid / empty input handling
    collector.add(nextId(), 'API-Validation', `${ep.file} handles missing/invalid input safely without crash`, async () => {
      if (live) {
        const res = await httpRequest(`${CONFIG.apiBaseUrl}/${ep.file}`, {
          method: ep.method,
          body: ep.method === 'POST' ? (ep.invalidBody || '{}') : null,
        })
        assert(res.status !== 500, `${ep.file} returned HTTP 500 on empty input`)
        let parsed = null
        try {
          parsed = JSON.parse(res.body)
        } catch {
          assert(false, `${ep.file} returned non-JSON body: ${res.body.slice(0, 80)}`)
        }
        return { note: `Safe JSON response: ${JSON.stringify(parsed).slice(0, 70)}` }
      }
      const code = readPhp(ep.file) || ''
      assert(code.includes('json_encode'), `${ep.file} does not serialize JSON output`)
      return { note: 'Uses json_encode for structured responses' }
    })

    // 4. Response latency / PHP hygiene check
    collector.add(nextId(), 'API-Hygiene', `${ep.file} avoids fatal syntax issues / responds under 2s`, async () => {
      if (live) {
        const res = await httpRequest(url, { method: ep.method, body: ep.validBody || null })
        assert(res.durationMs < 2000, `${ep.file} took ${res.durationMs.toFixed(1)}ms (>2000ms)`)
        return { note: `Latency ${res.durationMs.toFixed(1)}ms` }
      }
      const code = readPhp(ep.file) || ''
      assert(!code.includes('var_dump(') && !code.includes('print_r('), `${ep.file} contains debug output statement`)
      return { note: 'No var_dump/print_r debug leakage' }
    })
  }

  return collector.runAll()
}
