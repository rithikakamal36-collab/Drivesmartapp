import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import path from 'node:path'

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true })
}

export function safeReadFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8')
  } catch {
    return null
  }
}

export function safeListFiles(dirPath, extFilter = null) {
  const results = []
  function walk(dir) {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (['node_modules', 'dist', 'build', '.git', 'vendor'].includes(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(full)
      } else if (!extFilter || extFilter.some((ext) => entry.name.endsWith(ext))) {
        results.push(full)
      }
    }
  }
  walk(dirPath)
  return results
}

export async function isUrlReachable(targetUrl, timeoutMs = 2000) {
  return new Promise((resolve) => {
    let parsed
    try {
      parsed = new URL(targetUrl)
    } catch {
      return resolve(false)
    }
    const client = parsed.protocol === 'https:' ? https : http
    const req = client.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method: 'GET',
        timeout: timeoutMs,
      },
      (res) => {
        res.resume()
        resolve(res.statusCode >= 100 && res.statusCode < 600)
      }
    )
    req.on('error', () => resolve(false))
    req.on('timeout', () => {
      req.destroy()
      resolve(false)
    })
    req.end()
  })
}

export async function httpRequest(targetUrl, options = {}) {
  const { method = 'GET', headers = {}, body = null, timeoutMs = 5000 } = options
  const start = process.hrtime.bigint()
  return new Promise((resolve) => {
    let parsed
    try {
      parsed = new URL(targetUrl)
    } catch (err) {
      return resolve({ ok: false, status: 0, headers: {}, body: '', error: err.message, durationMs: 0, bytes: 0 })
    }
    const client = parsed.protocol === 'https:' ? https : http
    const payload = body !== null ? (typeof body === 'string' ? body : JSON.stringify(body)) : null
    const reqHeaders = { ...headers }
    if (payload !== null && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json'
    }
    if (payload !== null) {
      reqHeaders['Content-Length'] = Buffer.byteLength(payload)
    }
    const req = client.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method,
        headers: reqHeaders,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = []
        res.on('data', (chunk) => chunks.push(chunk))
        res.on('end', () => {
          const durationMs = Number(process.hrtime.bigint() - start) / 1e6
          const buf = Buffer.concat(chunks)
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 400,
            status: res.statusCode || 0,
            headers: res.headers,
            body: buf.toString('utf8'),
            error: null,
            durationMs,
            bytes: buf.length,
          })
        })
      }
    )
    req.on('error', (err) => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6
      resolve({ ok: false, status: 0, headers: {}, body: '', error: err.message, durationMs, bytes: 0 })
    })
    req.on('timeout', () => {
      req.destroy()
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6
      resolve({ ok: false, status: 0, headers: {}, body: '', error: 'timeout', durationMs, bytes: 0 })
    })
    if (payload !== null) req.write(payload)
    req.end()
  })
}

export function createTestCollector(suiteName) {
  const cases = []
  return {
    suiteName,
    get cases() {
      return cases
    },
    add(id, category, title, fnOrResult) {
      cases.push({ id, suite: suiteName, category, title, fnOrResult })
    },
    async runAll() {
      const results = []
      for (const tc of cases) {
        const start = Date.now()
        try {
          if (typeof tc.fnOrResult === 'function') {
            const ret = await tc.fnOrResult()
            if (ret && ret.skipped) {
              results.push({
                id: tc.id,
                suite: tc.suite,
                category: tc.category,
                title: tc.title,
                status: 'skipped',
                durationMs: Date.now() - start,
                message: ret.reason || 'Skipped',
                screenshot: null,
              })
            } else {
              results.push({
                id: tc.id,
                suite: tc.suite,
                category: tc.category,
                title: tc.title,
                status: 'passed',
                durationMs: Date.now() - start,
                message: (ret && ret.note) || 'Passed',
                screenshot: null,
              })
            }
          } else {
            results.push({
              id: tc.id,
              suite: tc.suite,
              category: tc.category,
              title: tc.title,
              status: tc.fnOrResult.status,
              durationMs: tc.fnOrResult.durationMs || 0,
              message: tc.fnOrResult.message || '',
              screenshot: tc.fnOrResult.screenshot || null,
            })
          }
        } catch (err) {
          results.push({
            id: tc.id,
            suite: tc.suite,
            category: tc.category,
            title: tc.title,
            status: 'failed',
            durationMs: Date.now() - start,
            message: err instanceof Error ? err.message : String(err),
            screenshot: err && err.screenshot ? err.screenshot : null,
          })
        }
      }
      return results
    },
  }
}

export function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed')
  }
}

export function percentile(sortedValues, p) {
  if (!sortedValues.length) return 0
  const idx = Math.ceil((p / 100) * sortedValues.length) - 1
  return sortedValues[Math.max(0, Math.min(sortedValues.length - 1, idx))]
}

export function padId(prefix, num) {
  return `${prefix}-${String(num).padStart(3, '0')}`
}
