import type { WebGLRenderer } from 'three'

/**
 * Read-only renderer counters for the hooks build. The renderer writes these
 * during the frame; the test hook copies them, never mutates the scene.
 */
export interface RendererInfo {
  calls: number
  triangles: number
}

let renderer: WebGLRenderer | null = null

export function registerRenderer(next: WebGLRenderer): void {
  renderer = next
}

export function readRendererInfo(): RendererInfo {
  if (renderer === null) return { calls: 0, triangles: 0 }
  const { calls, triangles } = renderer.info.render
  return { calls, triangles }
}
