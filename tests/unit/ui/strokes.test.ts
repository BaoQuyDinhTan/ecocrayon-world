import { describe, expect, it } from 'vitest'
import {
  addPoint,
  beginStroke,
  clear,
  createSketch,
  drawTo,
  endStroke,
  hasVisibleInk,
  isBlankImageData,
  isEmpty,
  mapPointer,
  moveCursor,
  sketchSignature,
  stamp,
  undo,
  type Ctx2D,
  type ImageDataLike,
} from '../../../src/ui/zones/studio/strokes'

interface RecordedCall {
  method: string
  args: number[]
}

function recordingContext(): { ctx: Ctx2D; calls: RecordedCall[] } {
  const calls: RecordedCall[] = []
  const ctx: Ctx2D = {
    lineCap: 'butt',
    lineJoin: 'miter',
    strokeStyle: '#000000',
    fillStyle: '#000000',
    lineWidth: 1,
    beginPath: () => calls.push({ method: 'beginPath', args: [] }),
    moveTo: (x, y) => calls.push({ method: 'moveTo', args: [x, y] }),
    lineTo: (x, y) => calls.push({ method: 'lineTo', args: [x, y] }),
    stroke: () => calls.push({ method: 'stroke', args: [] }),
    arc: (x, y, radius, start, end) =>
      calls.push({ method: 'arc', args: [x, y, radius, start, end] }),
    fill: () => calls.push({ method: 'fill', args: [] }),
  }
  return { ctx, calls }
}

describe('sketch stroke lifecycle', () => {
  it('takes one snapshot per completed freehand stroke', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    addPoint(s, { x: 20, y: 20 })
    addPoint(s, { x: 30, y: 30 })
    endStroke(s)
    expect(s.history.length).toBe(1)
    expect(s.strokes.length).toBe(1)
    expect(s.strokes[0]!.points).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ])
  })

  it('adds points to the live stroke without snapshotting until it ends', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    addPoint(s, { x: 20, y: 20 })
    expect(s.strokes.length).toBe(1)
    expect(s.strokes[0]!.points).toHaveLength(2)
    expect(s.history.length).toBe(0)
    endStroke(s)
    expect(s.strokes.length).toBe(1)
    expect(s.history.length).toBe(1)
  })

  it('undo restores the previous stroke set after a freehand stroke', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    addPoint(s, { x: 20, y: 20 })
    endStroke(s)
    undo(s)
    expect(s.strokes.length).toBe(0)
  })

  it('undo walks back one completed stroke at a time', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    endStroke(s)
    beginStroke(s, { x: 20, y: 20 }, 14, '#4CAF50')
    endStroke(s)

    undo(s)
    expect(s.strokes).toHaveLength(1)
    expect(s.strokes[0]!.color).toBe('#F58220')
    undo(s)
    expect(s.strokes).toHaveLength(0)
    expect(s.history).toHaveLength(0)
  })

  it('undo also removes a keyboard stamp', () => {
    const s = createSketch()
    const c = moveCursor({ x: 450, y: 300 }, 1, 0, { width: 900, height: 600 })
    stamp(s, c, '#F58220', 26)
    expect(s.strokes.length).toBe(1)
    undo(s)
    expect(s.strokes.length).toBe(0)
  })

  it('clamps points to the canvas', () => {
    const s = createSketch()
    beginStroke(s, { x: -50, y: 9000 }, 6, '#F58220')
    expect(s.strokes[0]!.points[0]).toEqual({ x: 0, y: 600 })
    addPoint(s, { x: 950, y: -20 })
    expect(s.strokes[0]!.points[1]).toEqual({ x: 900, y: 0 })
  })

  it('clamps a keyboard stamp to the canvas', () => {
    const s = createSketch()
    stamp(s, { x: -10, y: 700 }, '#F58220', 6)
    expect(s.strokes[0]!.points).toEqual([{ x: 0, y: 600 }])
    expect(s.history).toHaveLength(1)
  })

  it('caps history at 20 completed strokes', () => {
    const s = createSketch()
    for (let i = 0; i < 30; i++) stamp(s, { x: 10, y: 10 }, '#F58220', 6)
    expect(s.history.length).toBe(20)
    expect(s.strokes).toHaveLength(30)
  })

  it('leaves strokes that fell out of the history cap when undo runs out', () => {
    const s = createSketch()
    for (let i = 0; i < 30; i++) stamp(s, { x: 10, y: 10 }, '#F58220', 6)
    for (let i = 0; i < 20; i++) undo(s)
    expect(s.history).toHaveLength(0)
    expect(s.strokes).toHaveLength(10)
  })

  it('keeps history snapshots isolated from later strokes', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    endStroke(s)
    const firstSnapshot = s.history[0]!
    expect(firstSnapshot).toHaveLength(1)

    beginStroke(s, { x: 20, y: 20 }, 6, '#F58220')
    endStroke(s)

    expect(firstSnapshot).toHaveLength(1)
    expect(s.history[1]).toHaveLength(2)
  })

  it('clear removes all strokes and undo history', () => {
    const s = createSketch()
    stamp(s, { x: 10, y: 10 }, '#F58220', 6)
    stamp(s, { x: 20, y: 20 }, '#4CAF50', 14)
    const revisionBefore = s.revision

    clear(s)

    expect(s.strokes).toEqual([])
    expect(s.history).toEqual([])
    expect(s.revision).toBe(revisionBefore + 1)
    expect(isEmpty(s)).toBe(true)
  })

  it('reports an empty sketch only when it has no strokes', () => {
    const s = createSketch()
    expect(isEmpty(s)).toBe(true)
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    expect(isEmpty(s)).toBe(false)
    endStroke(s)
    expect(isEmpty(s)).toBe(false)
    clear(s)
    expect(isEmpty(s)).toBe(true)
  })
})

describe('sketch revision', () => {
  it('increments on completed freehand strokes, stamps, undo and clear', () => {
    const s = createSketch()
    expect(s.revision).toBe(0)

    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    addPoint(s, { x: 20, y: 20 })
    expect(s.revision).toBe(0)
    endStroke(s)
    expect(s.revision).toBe(1)

    stamp(s, { x: 30, y: 30 }, '#4CAF50', 14)
    expect(s.revision).toBe(2)

    undo(s)
    expect(s.revision).toBe(3)

    clear(s)
    expect(s.revision).toBe(4)
  })

  it('does not advance the revision for an added point', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
    const revisionBefore = s.revision
    addPoint(s, { x: 100, y: 100 })
    expect(s.revision).toBe(revisionBefore)
  })
})

describe('pointer and keyboard mapping', () => {
  it('scales pointer coordinates from a rendered rect into 900x600 canvas space', () => {
    expect(
      mapPointer(325, 200, { left: 100, top: 50, width: 450, height: 300 }),
    ).toEqual({ x: 450, y: 300 })
    expect(
      mapPointer(1800, 1200, { left: 0, top: 0, width: 1800, height: 1200 }),
    ).toEqual({ x: 900, y: 600 })
  })

  it('accepts an explicit canvas size', () => {
    expect(
      mapPointer(50, 50, { left: 0, top: 0, width: 100, height: 100 }, {
        width: 450,
        height: 300,
      }),
    ).toEqual({ x: 225, y: 150 })
  })

  it('clamps pointer coordinates to the canvas', () => {
    const rect = { left: 0, top: 0, width: 900, height: 600 }
    expect(mapPointer(-50, -50, rect)).toEqual({ x: 0, y: 0 })
    expect(mapPointer(2000, 2000, rect)).toEqual({ x: 900, y: 600 })
  })

  it('returns the origin for a zero-sized rect instead of NaN', () => {
    expect(mapPointer(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      x: 0,
      y: 0,
    })
  })

  it('moves the keyboard cursor by a delta and clamps it', () => {
    const size = { width: 900, height: 600 }
    expect(moveCursor({ x: 450, y: 300 }, 10, -20, size)).toEqual({ x: 460, y: 280 })
    expect(moveCursor({ x: 899, y: 599 }, 10, 10, size)).toEqual({ x: 900, y: 600 })
    expect(moveCursor({ x: 1, y: 1 }, -10, -10, size)).toEqual({ x: 0, y: 0 })
    expect(moveCursor({ x: 2000, y: -50 }, 0, 0, size)).toEqual({ x: 900, y: 0 })
  })
})

const PAPER = '#FFF8E7'

function imageData(pixels: Array<[number, number, number, number]>): ImageDataLike {
  const data = new Uint8ClampedArray(pixels.length * 4)
  pixels.forEach(([red, green, blue, alpha], index) => {
    data[index * 4] = red
    data[index * 4 + 1] = green
    data[index * 4 + 2] = blue
    data[index * 4 + 3] = alpha
  })
  return { data, width: pixels.length, height: 1 }
}

describe('sketchSignature', () => {
  it('is stable for identical content regardless of revision and history', () => {
    const saved = createSketch()
    stamp(saved, { x: 10, y: 10 }, '#F58220', 6)
    const savedSignature = sketchSignature(saved)

    stamp(saved, { x: 20, y: 20 }, '#4CAF50', 14)
    const changedSignature = sketchSignature(saved)
    undo(saved)

    expect(sketchSignature(saved)).toBe(savedSignature)
    expect(changedSignature).not.toBe(savedSignature)

    // Same content built through a different history has the same signature.
    const rebuilt = createSketch()
    stamp(rebuilt, { x: 10, y: 10 }, '#F58220', 6)
    expect(sketchSignature(rebuilt)).toBe(savedSignature)
    expect(rebuilt.revision).not.toBe(saved.revision)
  })

  it('differs when a point, brush or colour changes', () => {
    const base = createSketch()
    beginStroke(base, { x: 10, y: 20 }, 6, '#F58220')
    addPoint(base, { x: 30, y: 40 })
    endStroke(base)

    const movedPoint = createSketch()
    beginStroke(movedPoint, { x: 11, y: 20 }, 6, '#F58220')
    addPoint(movedPoint, { x: 30, y: 40 })
    endStroke(movedPoint)

    const otherBrush = createSketch()
    beginStroke(otherBrush, { x: 10, y: 20 }, 14, '#F58220')
    addPoint(otherBrush, { x: 30, y: 40 })
    endStroke(otherBrush)

    const otherColour = createSketch()
    beginStroke(otherColour, { x: 10, y: 20 }, 6, '#4CAF50')
    addPoint(otherColour, { x: 30, y: 40 })
    endStroke(otherColour)

    const baseSignature = sketchSignature(base)
    expect(sketchSignature(movedPoint)).not.toBe(baseSignature)
    expect(sketchSignature(otherBrush)).not.toBe(baseSignature)
    expect(sketchSignature(otherColour)).not.toBe(baseSignature)
  })
})

describe('hasVisibleInk', () => {
  it('is false for an empty sketch and for paper-coloured eraser strokes only', () => {
    const s = createSketch()
    expect(hasVisibleInk(s, PAPER)).toBe(false)

    stamp(s, { x: 10, y: 10 }, PAPER.toLowerCase(), 26)
    expect(hasVisibleInk(s, PAPER)).toBe(false)
  })

  it('is true when any stroke uses a non-paper colour, even after erasing', () => {
    const s = createSketch()
    stamp(s, { x: 10, y: 10 }, '#4CAF50', 14)
    expect(hasVisibleInk(s, PAPER)).toBe(true)

    stamp(s, { x: 10, y: 10 }, PAPER, 26)
    expect(hasVisibleInk(s, PAPER)).toBe(true)
  })
})

describe('isBlankImageData', () => {
  it('treats an all-paper raster as blank', () => {
    expect(isBlankImageData(imageData([
      [255, 248, 231, 255],
      [255, 248, 231, 255],
    ]), PAPER)).toBe(true)
  })

  it('rejects a raster with any visible ink', () => {
    expect(isBlankImageData(imageData([
      [255, 248, 231, 255],
      [76, 175, 80, 255],
    ]), PAPER)).toBe(false)
  })

  it('supports a tolerance and treats an unparseable paper colour as non-blank', () => {
    const nearPaper = imageData([[250, 244, 228, 255]])
    expect(isBlankImageData(nearPaper, PAPER)).toBe(false)
    expect(isBlankImageData(nearPaper, PAPER, 8)).toBe(true)
    expect(isBlankImageData(nearPaper, 'cream')).toBe(false)
  })
})

describe('drawTo', () => {
  it('draws a completed stroke scaled to the target size', () => {
    const s = createSketch()
    beginStroke(s, { x: 10, y: 20 }, 6, '#F58220')
    addPoint(s, { x: 30, y: 40 })
    endStroke(s)

    const { ctx, calls } = recordingContext()
    drawTo(ctx, s, { width: 450, height: 300 })

    expect(ctx.lineWidth).toBe(3)
    expect(ctx.strokeStyle).toBe('#F58220')
    expect(ctx.lineCap).toBe('round')
    expect(ctx.lineJoin).toBe('round')
    expect(calls).toEqual([
      { method: 'beginPath', args: [] },
      { method: 'moveTo', args: [5, 10] },
      { method: 'lineTo', args: [15, 20] },
      { method: 'stroke', args: [] },
    ])
  })

  it('draws the in-progress stroke so the canvas updates while drawing', () => {
    const s = createSketch()
    beginStroke(s, { x: 5, y: 5 }, 6, '#4CAF50')
    addPoint(s, { x: 15, y: 5 })

    const { ctx, calls } = recordingContext()
    drawTo(ctx, s, { width: 900, height: 600 })

    expect(calls).toEqual([
      { method: 'beginPath', args: [] },
      { method: 'moveTo', args: [5, 5] },
      { method: 'lineTo', args: [15, 5] },
      { method: 'stroke', args: [] },
    ])
  })

  it('draws a stamped dot as a filled circle', () => {
    const s = createSketch()
    stamp(s, { x: 100, y: 200 }, '#F58220', 26)

    const { ctx, calls } = recordingContext()
    drawTo(ctx, s, { width: 900, height: 600 })

    expect(ctx.fillStyle).toBe('#F58220')
    expect(calls).toEqual([
      { method: 'beginPath', args: [] },
      { method: 'arc', args: [100, 200, 13, 0, Math.PI * 2] },
      { method: 'fill', args: [] },
    ])
  })
})
