/**
 * Pure sketch model for the studio canvas.
 *
 * The model uses a fixed 900x600 logical canvas. Callers map pointer events with
 * `mapPointer`, move the keyboard cursor with `moveCursor`, and paint through a
 * `Ctx2D` so the lifecycle can be tested without a real canvas or DOM.
 */

export const CANVAS_WIDTH = 900
export const CANVAS_HEIGHT = 600

const HISTORY_LIMIT = 20

export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

/** The drawing surface operations used by the studio. */
export interface Ctx2D {
  lineCap: CanvasLineCap
  lineJoin: CanvasLineJoin
  strokeStyle: string | CanvasGradient | CanvasPattern
  fillStyle: string | CanvasGradient | CanvasPattern
  lineWidth: number
  beginPath(): void
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  stroke(): void
  arc(x: number, y: number, radius: number, startAngle: number, endAngle: number): void
  fill(): void
}

export interface Stroke {
  brush: number
  color: string
  points: Point[]
}

/**
 * `strokes` includes the live stroke while it is being drawn; `live` points at
 * that stroke until `endStroke` commits it. Each `history` entry is a snapshot
 * of the completed set after a stroke was committed. An eraser is simply a
 * stroke painted with the paper colour; no separate stroke kind is needed.
 */
export interface Sketch {
  strokes: Stroke[]
  live: Stroke | null
  history: Stroke[][]
  /** Set before the oldest retained snapshot when the history cap is reached. */
  base: Stroke[]
  revision: number
}

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min
  return Math.min(max, Math.max(min, value))
}

function clampPoint(p: Point): Point {
  return {
    x: clamp(p.x, 0, CANVAS_WIDTH),
    y: clamp(p.y, 0, CANVAS_HEIGHT),
  }
}

function cloneStroke(stroke: Stroke): Stroke {
  return {
    brush: stroke.brush,
    color: stroke.color,
    points: stroke.points.map((p) => ({ x: p.x, y: p.y })),
  }
}

function cloneStrokes(strokes: Stroke[]): Stroke[] {
  return strokes.map(cloneStroke)
}

function snapshot(sketch: Sketch): void {
  sketch.history.push(cloneStrokes(sketch.strokes))
  while (sketch.history.length > HISTORY_LIMIT) {
    const dropped = sketch.history.shift()
    if (dropped) sketch.base = dropped
  }
}

export function createSketch(): Sketch {
  return {
    strokes: [],
    live: null,
    history: [],
    base: [],
    revision: 0,
  }
}

export function beginStroke(
  sketch: Sketch,
  p: Point,
  brush: number,
  color: string,
): void {
  // A pointer-down always follows a pointer-up, but closing a stray live stroke
  // here keeps an interrupted gesture from being silently overwritten.
  if (sketch.live) endStroke(sketch)
  const stroke: Stroke = {
    brush,
    color,
    points: [clampPoint(p)],
  }
  sketch.live = stroke
  sketch.strokes.push(stroke)
}

export function addPoint(sketch: Sketch, p: Point): void {
  if (!sketch.live) return
  sketch.live.points.push(clampPoint(p))
}

export function endStroke(sketch: Sketch): void {
  if (!sketch.live) return
  sketch.live = null
  snapshot(sketch)
  sketch.revision += 1
}

export function undo(sketch: Sketch): void {
  if (sketch.history.length === 0) return
  sketch.history.pop()
  const previous = sketch.history[sketch.history.length - 1] ?? sketch.base
  sketch.strokes = cloneStrokes(previous)
  sketch.live = null
  sketch.revision += 1
}

export function clear(sketch: Sketch): void {
  sketch.strokes = []
  sketch.live = null
  sketch.history = []
  sketch.base = []
  sketch.revision += 1
}

export function isEmpty(sketch: Sketch): boolean {
  return sketch.strokes.length === 0
}

/**
 * A stable content signature derived only from the strokes (colour, brush and
 * points), not from `revision` or undo history. Returning to previously saved
 * content therefore reproduces its signature, so a content-identical save can
 * be rejected even when the revision counter moved.
 */
export function sketchSignature(sketch: Sketch): string {
  return sketch.strokes
    .map((stroke) =>
      [stroke.color, stroke.brush, ...stroke.points.map((p) => `${p.x},${p.y}`)].join(';'),
    )
    .join('|')
}

/**
 * True only when at least one stroke uses a colour other than the paper
 * colour. An eraser is a paper-coloured stroke, so an eraser-only sketch has
 * no visible ink and must not be savable.
 */
export function hasVisibleInk(sketch: Sketch, paperColour: string): boolean {
  const paper = paperColour.toLowerCase()
  return sketch.strokes.some((stroke) => stroke.color.toLowerCase() !== paper)
}

/** The pixel surface the studio inspects before exporting an image. */
export interface ImageDataLike {
  data: ArrayLike<number>
  width: number
  height: number
}

function parseHexColour(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (match === null) return null
  const value = Number.parseInt(match[1]!, 16)
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

/**
 * True when every pixel is within `tolerance` of the paper colour, i.e. the
 * raster has no visible ink. Stroke colours alone cannot reveal that eraser
 * strokes covered earlier marks, so this is the authoritative save guard.
 * A non-hex paper colour returns `false` (never treat unknown content as
 * blank).
 */
export function isBlankImageData(
  image: ImageDataLike,
  paperColour: string,
  tolerance = 0,
): boolean {
  const paper = parseHexColour(paperColour)
  if (paper === null) return false
  const { data } = image
  for (let i = 0; i + 3 < data.length; i += 4) {
    const red = data[i] ?? 0
    const green = data[i + 1] ?? 0
    const blue = data[i + 2] ?? 0
    if (
      Math.abs(red - paper[0]) > tolerance ||
      Math.abs(green - paper[1]) > tolerance ||
      Math.abs(blue - paper[2]) > tolerance
    ) {
      return false
    }
  }
  return true
}

/**
 * Creates one completed keyboard stamp at the cursor. A stamp is a single
 * point, rendered as a filled dot by `drawTo`.
 */
export function stamp(
  sketch: Sketch,
  cursor: Point,
  color: string,
  brush: number,
): void {
  sketch.strokes.push({
    brush,
    color,
    points: [clampPoint(cursor)],
  })
  snapshot(sketch)
  sketch.revision += 1
}

/**
 * Maps a pointer position inside a rendered canvas rect into logical 900x600
 * canvas space, clamping to the canvas edges.
 */
export function mapPointer(
  clientX: number,
  clientY: number,
  rect: Rect,
  size: Size = { width: CANVAS_WIDTH, height: CANVAS_HEIGHT },
): Point {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 }
  return {
    x: clamp(((clientX - rect.left) / rect.width) * size.width, 0, size.width),
    y: clamp(((clientY - rect.top) / rect.height) * size.height, 0, size.height),
  }
}

/** Moves the keyboard cursor by one key step and clamps it to the canvas. */
export function moveCursor(
  cursor: Point,
  dx: number,
  dy: number,
  size: Size,
): Point {
  return {
    x: clamp(cursor.x + dx, 0, size.width),
    y: clamp(cursor.y + dy, 0, size.height),
  }
}

/**
 * Paints the completed strokes and the live stroke in logical canvas space,
 * scaled to `size`. Callers are responsible for clearing the target first.
 */
export function drawTo(ctx: Ctx2D, sketch: Sketch, size: Size): void {
  if (size.width <= 0 || size.height <= 0) return

  const scaleX = size.width / CANVAS_WIDTH
  const scaleY = size.height / CANVAS_HEIGHT
  const scale = Math.min(scaleX, scaleY)
  const strokes = sketch.strokes

  for (const stroke of strokes) {
    const first = stroke.points[0]
    if (!first) continue

    if (stroke.points.length === 1) {
      ctx.fillStyle = stroke.color
      ctx.beginPath()
      ctx.arc(
        first.x * scaleX,
        first.y * scaleY,
        Math.max(0.5, (stroke.brush * scale) / 2),
        0,
        Math.PI * 2,
      )
      ctx.fill()
      continue
    }

    ctx.strokeStyle = stroke.color
    ctx.lineWidth = Math.max(0.5, stroke.brush * scale)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(first.x * scaleX, first.y * scaleY)
    for (let i = 1; i < stroke.points.length; i += 1) {
      const p = stroke.points[i]!
      ctx.lineTo(p.x * scaleX, p.y * scaleY)
    }
    ctx.stroke()
  }
}
