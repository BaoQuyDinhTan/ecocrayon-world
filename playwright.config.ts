import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  // Headless WebGL pages contend badly when several run together; one worker
  // keeps the interaction and screenshot suites deterministic.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    ...(process.env.ECOCRAYON_CHROMIUM_CHANNEL
      ? {
          launchOptions: {
            channel: process.env.ECOCRAYON_CHROMIUM_CHANNEL,
            args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
          },
        }
      : {}),
  },
  projects: [
    {
      name: 'chromium-hooks',
      testMatch: /(journey-school|garden|factory|studio|gallery|full-journey|revisit|persistence|a11y-keyboard|collision|steps|camera|look-controls)\.spec\.ts$/,
      use: { baseURL: 'http://127.0.0.1:4173' },
      webServer: {
        command: 'npm run build:e2e && npm run preview -- --outDir dist-e2e --port 4173 --host 127.0.0.1',
        env: { VITE_TEST_HOOKS: '1' },
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
    },
    {
      name: 'production',
      testMatch: /prod-hooks/,
      use: { baseURL: 'http://127.0.0.1:4174' },
      webServer: {
        command: 'npm run build:prod && npm run preview -- --outDir dist --port 4174 --host 127.0.0.1',
        env: { VITE_TEST_HOOKS: '' },
        url: 'http://127.0.0.1:4174',
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
    },
  ],
})
