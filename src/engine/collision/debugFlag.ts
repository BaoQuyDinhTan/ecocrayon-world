/**
 * The collision debug overlay is compiled only into DEV and `VITE_TEST_HOOKS=1`
 * builds. Even there it stays hidden until the URL explicitly opts in.
 */
export function collisionDebugEnabled(
  dev: boolean,
  testHooks: string | undefined,
  search: string,
): boolean {
  if (!dev && testHooks !== '1') return false
  return new URLSearchParams(search).get('collisionDebug') === '1'
}
