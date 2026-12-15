/**
 * Node.js 24+ exposes an experimental WebStorage global whose `localStorage`
 * getter returns undefined without `--localstorage-file` and shadows jsdom's
 * implementation in Vitest. Install a small spec-compatible in-memory Storage
 * for jsdom tests on those Node versions so `npm run verify` works identically
 * on Windows, Linux and macOS without POSIX-only NODE_OPTIONS syntax.
 */
class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>()

  get length(): number {
    return this.values.size
  }

  clear(): void {
    this.values.clear()
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }

  setItem(key: string, value: string): void {
    this.values.set(String(key), String(value))
  }
}

const nodeMajor = Number.parseInt(process.versions.node.split('.')[0] ?? '0', 10)
if (typeof window !== 'undefined' && nodeMajor >= 24) {
  const storage = new MemoryStorage()
  Object.defineProperty(globalThis, 'Storage', {
    value: MemoryStorage,
    configurable: true,
    enumerable: true,
    writable: true,
  })
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    enumerable: true,
    writable: true,
  })
}
