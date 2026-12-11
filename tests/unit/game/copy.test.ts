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

const vietnamese = /[đĐăĂâÂêÊôÔơƠưƯ\u1ea0-\u1ef9]|[aeiouy]\p{Mark}/iu
const textAttributes = new Set([
  'alt', 'title', 'placeholder',
  'aria-label', 'aria-description', 'aria-placeholder', 'aria-roledescription', 'aria-valuetext',
  'aria-braillelabel', 'aria-brailleroledescription',
  'children', 'label', 'description', 'heading', 'message', 'text',
])

// Follow literals that supply a JSX value, not literals used as lookup keys,
// conditions, or arguments to unrelated calls.
function copyContext(node: ts.Node): 'text' | 'technical' | undefined {
  if (ts.isJsxText(node)) return 'text'
  const parent = node.parent
  if (!parent) return undefined
  if (ts.isJsxAttribute(parent)) {
    return textAttributes.has(parent.name.getText()) ? 'text' : 'technical'
  }
  if (ts.isJsxExpression(parent)) {
    return ts.isJsxAttribute(parent.parent) ? copyContext(parent) : 'text'
  }
  if (ts.isTemplateSpan(parent) || ts.isTemplateExpression(parent) || ts.isParenthesizedExpression(parent)
    || (ts.isConditionalExpression(parent) && node !== parent.condition)) {
    return copyContext(parent)
  }
  if (ts.isBinaryExpression(parent)) {
    switch (parent.operatorToken.kind) {
      case ts.SyntaxKind.PlusToken:
      case ts.SyntaxKind.BarBarToken:
      case ts.SyntaxKind.QuestionQuestionToken:
        return copyContext(parent)
      case ts.SyntaxKind.AmpersandAmpersandToken:
        return node === parent.right ? copyContext(parent) : undefined
    }
  }
  return undefined
}

function inlineCopyInSource(path: string, text: string): string[] {
  const violations: string[] = []
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true)
  function visit(node: ts.Node) {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node)) {
      const context = copyContext(node)
      // Keep the broader accented-copy check outside known technical JSX values.
      // In copy positions also reject unaccented letters, while allowing icons and counts.
      if (context !== 'technical' && (vietnamese.test(node.text.normalize('NFD'))
        || (context === 'text' && /\p{L}/u.test(node.text)))) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
        violations.push(`${path}:${line + 1}: ${node.text.trim()}`)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return violations
}

function inlineCopy(directory: string): string[] {
  const violations: string[] = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      violations.push(...inlineCopy(path))
    } else if (/\.[jt]sx?$/u.test(path)) {
      violations.push(...inlineCopyInSource(path, readFileSync(path, 'utf8')))
    }
  }
  return violations
}

it.each([
  ['<p>Xin chao</p>', 'Xin chao'],
  ['<p>Xin chào</p>', 'Xin chào'],
  ['<p>{"Bat dau"}</p>', 'Bat dau'],
  ['<p>{ready ? COPY["title.start"] : "Thu lai"}</p>', 'Thu lai'],
  ['<p>{ready && "San sang"}</p>', 'San sang'],
  ['<p>{`Diem: ${score}`}</p>', 'Diem:'],
  ['<button aria-label="Quay lai" />', 'Quay lai'],
  ['<input placeholder={"Ten cua em"} />', 'Ten cua em'],
  ['<img alt="Mat troi" />', 'Mat troi'],
  ['<p title="Ten cua em" />', 'Ten cua em'],
  ['const error = "Thử lại nhé!"', 'Thử lại nhé!'],
])('flags inline copy in %s', (snippet, text) => {
  expect(inlineCopyInSource('fixture.tsx', snippet)).toEqual([`fixture.tsx:1: ${text}`])
})

it('allows technical attributes, identifiers, graphic notation, and dynamic copy', () => {
  const snippet = `
    // Tiếng Việt in a comment
    <main id="avatar-heading" className={active ? "is-active" : "menu-có-sẵn"}
          aria-labelledby="avatar-heading" aria-live="polite" data-region="avatar">
      <button aria-label={COPY["avatar.back"]} onClick={() => navigate("title")}>
        {COPY["avatar.back"]}
      </button>
      <img alt="" src="/avatar.svg" />
      <Logo label={\`\${COPY["hud.avatar"]}: \${avatarLabels[preset]}\`} />
      <input name="avatar-preset" type="radio" value="2" />
      <svg viewBox="0 0 48 48"><path d="M0 0 L48 48" fill="var(--ink)" /></svg>
      <span aria-hidden="true">★ ✿ 0/2 · 42%</span>
    </main>
  `
  expect(inlineCopyInSource('fixture.tsx', snippet)).toEqual([])
})

it('keeps inline player-facing copy out of UI, app and scene components', () => {
  expect(['src/app', 'src/ui', 'src/engine'].flatMap(inlineCopy)).toEqual([])
})
