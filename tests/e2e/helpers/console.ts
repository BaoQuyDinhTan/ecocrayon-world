import type { Page } from '@playwright/test'

/** Collect browser console errors and uncaught page errors for a test. */
export function collectConsoleErrors(page: Page, errors: string[] = []): string[] {
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}
