import fs from 'node:fs'
import path from 'node:path'
import { REPORTS_DIR } from '../config/test.config.js'
import { ensureDir } from './helpers.js'
import { writeAllReports } from './generate-report.js'

const argDir = process.argv.find((a) => a.startsWith('--dir='))?.split('=')[1]
const inputDir = argDir ? path.resolve(argDir) : REPORTS_DIR

function findFiles(dir, targetName, acc = []) {
  if (!fs.existsSync(dir)) return acc
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) findFiles(full, targetName, acc)
    else if (entry.name === targetName) acc.push(full)
  }
  return acc
}

const resultFiles = findFiles(inputDir, 'results.json').filter((f) => path.resolve(f) !== path.join(REPORTS_DIR, 'results.json'))
const merged = []
let totalDurationMs = 0

for (const file of resultFiles) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (Array.isArray(data.results)) merged.push(...data.results)
  totalDurationMs += data.summary?.durationMs || 0
}

// Copy latest vulnerability-report.json and load-report.json if present in sub-artifacts
ensureDir(REPORTS_DIR)
for (const name of ['vulnerability-report.json', 'load-report.json']) {
  const matches = findFiles(inputDir, name)
  if (matches.length && path.resolve(matches[0]) !== path.join(REPORTS_DIR, name)) {
    fs.copyFileSync(matches[0], path.join(REPORTS_DIR, name))
  }
}

if (!merged.length) {
  console.warn(`No shard results.json found in ${inputDir}; skipping merge.`)
  process.exit(0)
}

const summary = writeAllReports(merged, totalDurationMs)
console.log(`Merged ${resultFiles.length} report(s): ${summary.total} tests (${summary.passed} passed, ${summary.failed} failed, ${summary.skipped} skipped)`)
