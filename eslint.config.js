import tseslint from 'typescript-eslint'

const gameRule = ['error', {
  patterns: [
    { group: ['three', 'three/*', '@react-three/*'], message: 'game/ must not import three' },
    { group: ['../ui/*', '../../ui/*', '../engine/*', '../../engine/*'], message: 'game must not import ui or engine' },
  ],
}]

const uiRule = ['error', {
  patterns: [
    { group: ['three', 'three/*', '@react-three/*'], message: 'ui/ must not import three' },
    { group: ['../engine/*', '../../engine/*'], message: 'ui must not import engine; read game through hooks' },
  ],
}]

const engineRule = ['error', {
  patterns: [
    { group: ['../ui/*', '../../ui/*'], message: 'engine must not import ui' },
  ],
}]

export default [
  { ignores: ['dist/', 'dist-e2e/', 'coverage/'] },
  { files: ['**/*.{ts,tsx}'], languageOptions: { parser: tseslint.parser } },
  { files: ['src/game/**'], rules: { 'no-restricted-imports': gameRule } },
  { files: ['src/ui/**'], rules: { 'no-restricted-imports': uiRule } },
  { files: ['src/engine/**'], rules: { 'no-restricted-imports': engineRule } },
]
