import { defineConfig } from 'vitest/config'

const coveredPaths = ['src/game/**', 'src/engine/collision/**', 'src/engine/camera/clampCamera.ts']
const minimumCoverage = { statements: 90, branches: 90, functions: 90, lines: 90 }

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: coveredPaths,
      thresholds: {
        'src/game/**': minimumCoverage,
        'src/engine/collision/**': minimumCoverage,
        'src/engine/camera/clampCamera.ts': minimumCoverage,
      },
    },
  },
})
