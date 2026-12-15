import { expect, it } from 'vitest'
import {
  AUTHORED_ATTACHMENTS,
  FACTORY_PROPS,
  VILLAGE_PROPS,
} from '../../../src/engine/props/descriptors'
import { propRenderParts as exteriorRenderParts } from '../../../src/engine/village/props/ExteriorProp'
import {
  FACTORY_ROOF,
  factoryParapets,
  factoryRoofDeckTop,
} from '../../../src/engine/village/buildings/factoryRoof'
import { partExtents } from '../../../src/engine/props/parts'
import {
  FACTORY_DOOR_TOP,
  FACTORY_WALL_HEIGHT,
  FACTORY_DOOR_HEAD_RENDER_BOX,
} from '../../../src/engine/collision/worldModels'
import { FACTORY_BOUNDS } from '../../../src/game/factory'
import { factoryTrimBoxes } from '../../../src/engine/village/buildings/factoryTrim'
import {
  SCHOOL_OCULUS,
  SCHOOL_ROOF,
  schoolRoofSlabs,
  schoolRoofTopY,
  schoolRoofUndersideY,
} from '../../../src/engine/village/buildings/schoolRoof'
import { artPalette } from '../../../src/theme'

interface BoxPart {
  position: [number, number, number]
  scale: [number, number, number]
  rotation?: [number, number, number]
  color: string
}

function unrotatedBoxes(parts: readonly { geometry: string; position: [number, number, number]; scale: [number, number, number]; rotation?: [number, number, number]; color: string }[]): BoxPart[] {
  return parts.filter((part) => (
    part.geometry === 'box'
    && (part.rotation === undefined || part.rotation.every((value) => Math.abs(value) < 1e-9))
  ))
}

function extent(part: BoxPart, axis: 0 | 1 | 2): [number, number] {
  return [part.position[axis] - part.scale[axis] / 2, part.position[axis] + part.scale[axis] / 2]
}

function overlap(a: [number, number], b: [number, number]): number {
  return Math.min(a[1], b[1]) - Math.max(a[0], b[0])
}

/** Returns pairs of same-facing parallel box faces that can z-fight. */
function coplanarConflicts(boxes: readonly BoxPart[]): string[] {
  const conflicts: string[] = []
  const minSeparation = 0.008
  for (let firstIndex = 0; firstIndex < boxes.length; firstIndex += 1) {
    const first = boxes[firstIndex]!
    for (let secondIndex = firstIndex + 1; secondIndex < boxes.length; secondIndex += 1) {
      const second = boxes[secondIndex]!
      for (const axis of [0, 1, 2] as const) {
        const others = ([0, 1, 2] as const).filter((candidate) => candidate !== axis)
        const overlapArea = others.every((other) => overlap(extent(first, other), extent(second, other)) > 0.004)
        if (!overlapArea) continue
        for (const side of [0, 1] as const) {
          const separation = Math.abs(extent(first, axis)[side] - extent(second, axis)[side])
          if (separation < minSeparation) {
            conflicts.push(
              `axis ${axis} side ${side} sep ${separation.toFixed(4)} ` +
              `${first.color}@${first.position.join(',')} vs ${second.color}@${second.position.join(',')}`,
            )
          }
        }
      }
    }
  }
  return conflicts
}

it('keeps authored door, window and sign boxes free of coplanar or near-coplanar faces', () => {
  for (const attachment of AUTHORED_ATTACHMENTS) {
    const boxes = unrotatedBoxes(attachment.parts)
    expect(coplanarConflicts(boxes), attachment.id).toEqual([])
  }
})

it('keeps descriptor box props free of coplanar or near-coplanar faces', () => {
  for (const prop of [...VILLAGE_PROPS, ...FACTORY_PROPS]) {
    if (prop.render.kind !== 'descriptor') continue
    const parts = exteriorRenderParts(prop)
    const boxes = unrotatedBoxes(parts)
    expect(coplanarConflicts(boxes), prop.id).toEqual([])
  }
})

it('uses narrower barrel bodies so the hoops and rims read without z-fighting', () => {
  const barrels = [...VILLAGE_PROPS, ...FACTORY_PROPS].filter((prop) => prop.render.kind === 'descriptor' && prop.render.visual === 'barrel')
  expect(barrels.length).toBeGreaterThan(0)
  for (const barrel of barrels) {
    const parts = exteriorRenderParts(barrel)
    const cylinders = parts.filter((part) => part.geometry === 'cylinder')
    expect(cylinders.length).toBeGreaterThanOrEqual(3)
    const radii = cylinders.map((part) => part.scale[0])
    const bodyRadius = radii[0]!
    const rimRadii = radii.slice(1)
    for (const rimRadius of rimRadii) {
      expect(rimRadius - bodyRadius, barrel.id).toBeGreaterThanOrEqual(0.02)
    }
    for (const part of parts) {
      const half = partExtents(part)
      expect(part.position[0] + half.hw, barrel.id).toBeLessThanOrEqual(
        (barrel.shape.kind === 'circle' ? barrel.shape.x + barrel.shape.r : 0) + 1e-9,
      )
    }
  }
})

it('keeps the garden signpost below its panel without coplanar overlap', () => {
  const signpost = VILLAGE_PROPS.find((prop) => prop.id === 'village.garden.signpost')
  expect(signpost).toBeDefined()
  const parts = exteriorRenderParts(signpost!)
  const boxes = unrotatedBoxes(parts)
  expect(coplanarConflicts(boxes)).toEqual([])
  const post = boxes[0]!
  const board = boxes[1]!
  const postTop = extent(post, 1)[1]
  const boardBottom = extent(board, 1)[0]
  expect(postTop).toBeLessThanOrEqual(boardBottom + 1e-6)
  const postHalfWidth = post.scale[0] / 2
  const boardHalfWidth = board.scale[0] / 2
  expect(postHalfWidth).toBeLessThan(boardHalfWidth)
})

it('closes the school roof with aligned gable slopes, ridge overlap and no overhang hole', () => {
  const slabs = schoolRoofSlabs()
  expect(slabs).toHaveLength(2)
  const [left, right] = slabs
  expect(left.side).toBe(-1)
  expect(right.side).toBe(1)
  expect(schoolRoofUndersideY(SCHOOL_ROOF.halfWidth)).toBeCloseTo(SCHOOL_ROOF.wallTop, 6)
  expect(schoolRoofUndersideY(0)).toBeCloseTo(SCHOOL_ROOF.ridgeY, 6)
  expect(schoolRoofTopY(0)).toBeGreaterThan(SCHOOL_ROOF.ridgeY)
  expect(schoolRoofTopY(SCHOOL_ROOF.halfWidth)).toBeGreaterThan(schoolRoofUndersideY(SCHOOL_ROOF.halfWidth))

  // Slabs extend past the ridge so the two sides overlap, and past both gable faces in Z.
  for (const slab of slabs) {
    const [x, y, z] = slab.position
    const [length, thickness, depth] = slab.size
    expect(thickness).toBeCloseTo(SCHOOL_ROOF.thickness, 6)
    expect(depth).toBeGreaterThanOrEqual(SCHOOL_ROOF.halfDepth * 2 + 0.5)
    expect(z).toBe(0)
    expect(y).toBeGreaterThan(SCHOOL_ROOF.wallTop)
    expect(y).toBeLessThan(schoolRoofTopY(0))
    // The slab's inner (ridge-side) end crosses the ridge plane x = 0.
    const innerX = slab.side === 1 ? x - Math.cos(slab.rotationZ) * length / 2 : x + Math.cos(slab.rotationZ) * length / 2
    expect(slab.side === 1 ? innerX : -innerX).toBeLessThan(0)
  }

  // The outer eave sits beyond the wall and below the wall top, forming a real overhang.
  const eaveUnderside = schoolRoofUndersideY(SCHOOL_ROOF.halfWidth + SCHOOL_ROOF.eaveOverhang)
  expect(eaveUnderside).toBeLessThan(SCHOOL_ROOF.wallTop)
})

it('meets the factory door head flush with the door top and wall opening edges', () => {
  const [x, y, z] = FACTORY_DOOR_HEAD_RENDER_BOX.position
  const [width, height, depth] = FACTORY_DOOR_HEAD_RENDER_BOX.size
  expect(x).toBe(0)
  expect(z).toBe(FACTORY_BOUNDS.maxZ)
  expect(width).toBeCloseTo(2.4, 6)
  expect(depth).toBeGreaterThanOrEqual(0.3)
  expect(y - height / 2).toBeGreaterThanOrEqual(FACTORY_DOOR_TOP - 1e-6)
  expect(y + height / 2).toBeGreaterThanOrEqual(FACTORY_WALL_HEIGHT)
})


it('seats factory parapets on the roof deck without overlapping or coplanar trim', () => {
  const parapets = factoryParapets({ hw: 4, hd: 3 }).map((part) => ({
    position: part.position,
    scale: part.scale,
    color: part.id,
  }))
  expect(parapets).toHaveLength(4)
  for (const part of parapets) {
    const bottom = part.position[1] - part.scale[1] / 2
    expect(bottom).toBeCloseTo(factoryRoofDeckTop(), 6)
    expect(bottom).toBeGreaterThanOrEqual(FACTORY_ROOF.deckY + FACTORY_ROOF.deckHeight / 2 - 1e-9)
  }
  expect(coplanarConflicts(parapets)).toEqual([])
})


it('keeps factory string-course corners and pilasters clear of coplanar shell faces', () => {
  const rect = { hw: 4, hd: 3 }
  const trim = factoryTrimBoxes(rect).map((part) => ({
    position: part.position,
    scale: part.scale,
    color: part.id,
  }))
  const body = { position: [0, 2, 0] as [number, number, number], scale: [8, 4, 6] as [number, number, number], color: 'body' }
  expect(coplanarConflicts([...trim, body])).toEqual([])
  const courses = trim.filter((part) => part.color.startsWith('course-'))
  expect(coplanarConflicts(courses)).toEqual([])
  const front = courses.find((part) => part.color === 'course-front')!
  const right = courses.find((part) => part.color === 'course-right')!
  // Front/back runs butt into the side inner faces; side runs span to the
  // front/back outer face so the outer corner is fully covered.
  expect(front.scale[0] / 2).toBeCloseTo(right.position[0] - right.scale[0] / 2, 6)
  expect(right.scale[2] / 2).toBeCloseTo(front.position[2] + front.scale[2] / 2, 6)
})


it('keeps the complete factory exterior stack free of coplanar or near-coplanar faces', () => {
  const rect = { hw: 4, hd: 3 }
  const roofDeckTop = FACTORY_ROOF.deckY + FACTORY_ROOF.deckHeight / 2
  const shell: BoxPart[] = [
    { position: [0, 0.16, 0], scale: [rect.hw * 2 + 0.5, 0.32, rect.hd * 2 + 0.5], color: 'plinth' },
    { position: [0, 2.15, 0], scale: [rect.hw * 2, 3.7, rect.hd * 2], color: 'wall' },
    { position: [0, 0.6375, 0], scale: [rect.hw * 2 + 0.08, 0.635, rect.hd * 2 + 0.08], color: 'dado' },
    { position: [0, FACTORY_ROOF.deckY, 0], scale: [rect.hw * 2 + 0.55, FACTORY_ROOF.deckHeight, rect.hd * 2 + 0.55], color: 'deck' },
    { position: [0, 3.9, 0], scale: [rect.hw * 2 + 0.35, 0.12, rect.hd * 2 + 0.35], color: 'cornice' },
    ...factoryParapets(rect).map((part) => ({ position: part.position, scale: part.scale, color: `parapet-${part.id}` })),
    ...factoryTrimBoxes(rect).map((part) => ({ position: part.position, scale: part.scale, color: part.id })),
  ]
  expect(roofDeckTop).toBeGreaterThan(FACTORY_ROOF.deckY)
  expect(coplanarConflicts(shell)).toEqual([])
})

it('keeps the gallery frame full outer bounds while separating bar/post surfaces', () => {
  const frame = AUTHORED_ATTACHMENTS.find((attachment) => attachment.id === 'village.gallery.frame')!
  const timber = unrotatedBoxes(frame.parts).filter((part) => part.color === artPalette.timberDark)
  expect(timber).toHaveLength(4)
  const bounds = (axis: 0 | 1 | 2): [number, number] => [
    Math.min(...timber.map((part) => extent(part, axis)[0])),
    Math.max(...timber.map((part) => extent(part, axis)[1])),
  ]
  expect(bounds(0)).toEqual([expect.closeTo(-12.99, 6), expect.closeTo(-12.85, 6)])
  expect(bounds(1)).toEqual([expect.closeTo(0.325, 6), expect.closeTo(3.275, 6)])
  expect(bounds(2)).toEqual([expect.closeTo(-5.91, 6), expect.closeTo(-2.59, 6)])
})

it('overlaps school oculus layers in depth while keeping outer faces distinct', () => {
  const layers = [SCHOOL_OCULUS.frame, SCHOOL_OCULUS.glass, SCHOOL_OCULUS.horizontalBar, SCHOOL_OCULUS.verticalBar] as const
  const span = (layer: { z: number; depth: number }): [number, number] => [layer.z - layer.depth / 2, layer.z + layer.depth / 2]
  for (let index = 1; index < layers.length; index += 1) {
    const back = span(layers[index]!)
    const front = span(layers[index - 1]!)
    expect(back[0], `layer ${index} overlaps the previous layer`).toBeLessThan(front[1])
    expect(back[1] - front[1], `layer ${index} outer face`).toBeGreaterThanOrEqual(0.008)
  }
  const frame = span(SCHOOL_OCULUS.frame)
  expect(frame[0]).toBeLessThan(2.5)
})
