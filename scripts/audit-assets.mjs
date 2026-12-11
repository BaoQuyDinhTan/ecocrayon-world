import { readFile } from 'node:fs/promises'
import ts from 'typescript'

// Node 20.0 cannot load TypeScript directly. Compile the single audit module
// in memory; its runtime imports are all node: builtins.
const source = await readFile(new URL('./audit-assets.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { audit } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
const report = await audit({ root: process.argv[2] })

for (const warning of report.warnings) console.warn(warning)
for (const error of report.errors) console.error(error)
console.log(`${report.ok ? 'ok' : 'failed'}: ${report.errors.length} errors`)
process.exitCode = report.ok ? 0 : 1
