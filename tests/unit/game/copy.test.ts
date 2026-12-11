import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'
import { COPY } from '../../../src/game/data/copy.vi'

it('has no empty copy entries', () => {
  for (const [key, text] of Object.entries(COPY)) expect(text.trim(), key).not.toBe('')
})

it('keeps every guide line to at most 12 words', () => {
  const guideLines = Object.entries(COPY).filter(([key]) => key.startsWith('guide.'))
  expect(guideLines.length).toBeGreaterThan(0)
  for (const [key, line] of guideLines) {
    expect(line.trim().split(/\s+/u).length, key).toBeLessThanOrEqual(12)
  }
})

// Identify accented Vietnamese in string literals, template text and JSX text,
// including accessibility attributes, without treating comments as UI copy.
const vietnamese = /[đĐăĂâÂêÊôÔơƠưƯ\u1ea0-\u1ef9]|[aeiouy]\p{Mark}/iu

function inlineCopy(directory: string): string[] {
  const violations: string[] = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      violations.push(...inlineCopy(path))
    } else if (/\.[jt]sx?$/u.test(path)) {
      const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true)
      function visit(node: ts.Node) {
        if ((ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node))
          && vietnamese.test(node.text.normalize('NFD'))) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
          violations.push(`${path}:${line + 1}: ${node.text.trim()}`)
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    }
  }
  return violations
}

it('keeps inline Vietnamese out of UI, app and scene components', () => {
  expect(['src/app', 'src/ui', 'src/engine'].flatMap(inlineCopy)).toEqual([])
})
