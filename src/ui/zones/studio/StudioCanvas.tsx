import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { COPY } from '../../../game/data/copy.vi'
import {
  addPoint,
  beginStroke,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  drawTo,
  endStroke,
  mapPointer,
  moveCursor,
  stamp,
  type Point,
  type Sketch,
  type Size,
} from './strokes'
import { PAPER_COLOUR, CURSOR_COLOUR } from './palette'

const CANVAS_LOGICAL_SIZE: Size = { width: CANVAS_WIDTH, height: CANVAS_HEIGHT }
const CURSOR_START: Point = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2 }
const CURSOR_STEP = 20

function displayDpr(): number {
  return Math.min(2, Math.max(1, window.devicePixelRatio || 1))
}

function fillPaper(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = PAPER_COLOUR
  ctx.fillRect(0, 0, width, height)
}

/** Renders the sketch to a fresh 900x600 canvas for WebP export. */
export function renderSketchCanvas(sketch: Sketch): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_WIDTH
  canvas.height = CANVAS_HEIGHT
  const ctx = canvas.getContext('2d')
  if (ctx === null) throw new Error('Canvas 2D is unavailable')
  fillPaper(ctx, CANVAS_WIDTH, CANVAS_HEIGHT)
  drawTo(ctx, sketch, CANVAS_LOGICAL_SIZE)
  return canvas
}

export function StudioCanvas({ sketch, revision, color, brush, onSketchChange }: {
  sketch: Sketch
  revision: number
  color: string
  brush: number
  onSketchChange: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [cursor, setCursor] = useState<Point>(CURSOR_START)
  const [showCursor, setShowCursor] = useState(false)
  const dpr = displayDpr()
  const width = CANVAS_WIDTH * dpr
  const height = CANVAS_HEIGHT * dpr

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (canvas === null) return
    const ctx = canvas.getContext('2d')
    if (ctx === null) return

    fillPaper(ctx, width, height)
    drawTo(ctx, sketch, { width, height })

    if (showCursor) {
      const scale = Math.min(width / CANVAS_WIDTH, height / CANVAS_HEIGHT)
      ctx.strokeStyle = CURSOR_COLOUR
      ctx.lineWidth = Math.max(1, dpr)
      ctx.beginPath()
      ctx.arc(cursor.x * scale, cursor.y * scale, Math.max(4, (brush * scale) / 2), 0, Math.PI * 2)
      ctx.stroke()
    }
  }, [sketch, cursor, showCursor, brush, width, height, dpr])

  useEffect(() => draw(), [draw, revision])

  function pointFrom(event: ReactPointerEvent<HTMLCanvasElement>): Point {
    return mapPointer(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
  }

  function onPointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    event.preventDefault()
    event.currentTarget.focus()
    setShowCursor(false)
    drawing.current = true
    beginStroke(sketch, pointFrom(event), brush, color)
    draw()
  }

  function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    addPoint(sketch, pointFrom(event))
    draw()
  }

  function finishPointer() {
    if (!drawing.current) return
    drawing.current = false
    endStroke(sketch)
    onSketchChange()
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLCanvasElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [0, -CURSOR_STEP],
      ArrowDown: [0, CURSOR_STEP],
      ArrowLeft: [-CURSOR_STEP, 0],
      ArrowRight: [CURSOR_STEP, 0],
    }
    if (event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault()
      setShowCursor(true)
      stamp(sketch, cursor, color, brush)
      onSketchChange()
      return
    }
    const move = moves[event.key]
    if (move === undefined) return
    event.preventDefault()
    setShowCursor(true)
    setCursor((current) => moveCursor(current, move[0], move[1], CANVAS_LOGICAL_SIZE))
  }

  return (
    <canvas
      ref={canvasRef}
      className="studio-canvas"
      width={width}
      height={height}
      style={{ aspectRatio: '3 / 2', width: '100%', touchAction: 'none' }}
      tabIndex={0}
      aria-label={COPY['studio.canvas']}
      aria-description={COPY['studio.keyboardHelp']}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onPointerLeave={finishPointer}
      onKeyDown={onKeyDown}
      onFocus={() => setShowCursor(true)}
    />
  )
}
