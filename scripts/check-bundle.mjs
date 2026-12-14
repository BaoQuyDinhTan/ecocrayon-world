import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const ROOT = process.argv[2] ?? 'dist'
const MAX_TOTAL = 6 * 1024 * 1024
const MAX_GLB = 1.5 * 1024 * 1024

async function walk(directory) {
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await walk(path))
    else if (entry.isFile()) files.push(path)
  }
  return files
}

const files = await walk(ROOT)
const rows = []
let total = 0
let failed = false

for (const file of files) {
  const bytes = await readFile(file)
  const gzip = gzipSync(bytes).length
  const raw = (await stat(file)).size
  total += gzip
  rows.push({ file, raw, gzip })
  if (file.toLowerCase().endsWith('.glb') && raw > MAX_GLB) {
    console.error(`GLB budget failed: ${file} is ${raw} bytes (max ${MAX_GLB})`)
    failed = true
  }
}

rows.sort((a, b) => b.gzip - a.gzip)
console.log(`Bundle gzip total: ${(total / 1024).toFixed(1)} kB (max ${(MAX_TOTAL / 1024 / 1024).toFixed(0)} MB)`)
for (const row of rows.slice(0, 10)) {
  console.log(`  ${(row.gzip / 1024).toFixed(1).padStart(8)} kB  ${row.file}`)
}
if (total > MAX_TOTAL) {
  console.error(`Total gzip budget failed: ${total} > ${MAX_TOTAL}`)
  failed = true
}
if (failed) process.exitCode = 1
