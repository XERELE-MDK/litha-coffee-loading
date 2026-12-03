// Prints the gzip size of the published bundles and fails above the budget.
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const BUDGET_KB = 13
let failed = false
for (const file of ['dist/litha-coffee-loading.js', 'dist/litha-coffee-loading.umd.cjs']) {
  const raw = readFileSync(new URL(`../${file}`, import.meta.url))
  const gz = gzipSync(raw, { level: 9 }).length / 1024
  console.log(`${file}: ${(raw.length / 1024).toFixed(1)} KB raw, ${gz.toFixed(2)} KB gzip`)
  if (gz > BUDGET_KB) failed = true
}
if (failed) {
  console.error(`Over the ${BUDGET_KB} KB gzip budget.`)
  process.exit(1)
}
