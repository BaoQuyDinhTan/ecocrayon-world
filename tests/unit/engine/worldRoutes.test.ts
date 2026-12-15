import { describe, expect, it } from 'vitest'
import { PLAYER_RADIUS, distanceToPoint } from '../../../src/engine/collision/colliders'
import type { Footprint, SolidVolume } from '../../../src/engine/collision/modelTypes'
import { resolveMove } from '../../../src/engine/collision/resolve'
import { MAX_STEP_UP, surfaceHeightAt } from '../../../src/engine/collision/surfaces'
import {
  FACTORY_MODEL,
  VILLAGE_MODEL,
} from '../../../src/engine/collision/worldModels'
import { stepPlayer } from '../../../src/engine/player/stepPlayer'
import {
  AUTHORED_ATTACHMENTS,
  AUTHORED_OVERHEAD,
  AUTHORED_RENDER_CONSUMERS,
  DOOR_STEP_STACKS,
  DOOR_STEP_STACK_LIST,
  FACTORY_PROPS,
  VILLAGE_PROPS,
  doorStepRisers,
  type WorldPropDescriptor,
} from '../../../src/engine/props/descriptors'
import {
  BUSH_SOLID_HEIGHT,
  DECOR,
  bushSolidRadius,
  isLargeStone,
  stoneSolidRadius,
} from '../../../src/engine/village/decor'
import {
  GARDEN_BED,
  GARDEN_BED_APPROACH,
  GARDEN_BED_HALF_DEPTH,
  GARDEN_BED_HALF_WIDTH,
  GARDEN_BED_TOP,
  GARDEN_BED_POST_HALF,
  GARDEN_BED_POST_OFFSET_X,
  GARDEN_BED_POST_OFFSET_Z,
  GARDEN_CAN,
  GARDEN_CAN_APPROACH,
  GARDEN_CAN_RADIUS,
  GARDEN_CAN_SPOUT_CENTER_X,
  GARDEN_CAN_SPOUT_CENTER_Y,
  GARDEN_CAN_SPOUT_LENGTH,
  GARDEN_CAN_TOP,
  GARDEN_CAN_SPOUT_RADIUS,
  GARDEN_CAN_SPOUT_TILT,
  GARDEN_INTERACT_RANGE,
} from '../../../src/engine/village/gardenPoints'
import { partExtents, propRenderParts } from '../../../src/engine/village/props/ExteriorProp'
import { partsBounds } from '../../../src/engine/props/parts'
import {
  CLEARANCE_RADIUS,
  FACTORY_DOOR_APPROACH,
  FACTORY_ROUTE_PATHS,
  VILLAGE_DOOR_APPROACHES,
  VILLAGE_ROUTE_PATHS,
} from '../../../src/engine/worldRoutes'
import { VILLAGE_DOORS, VILLAGE_ZONE_TRIGGERS } from '../../../src/engine/village/doors'
import { FACTORY_BOUNDS, FACTORY_SPAWN, nearestFactoryInteraction } from '../../../src/game/factory'
import { freePoint, reachableFrom, reaches } from './support/routeGraph'

const VILLAGE_PROP_IDS = [
  'village.garden.bed.0',
  'village.garden.bed.1',
  'village.garden.bed.2',
  'village.garden.can',
  'village.garden.seedbench',
  'village.garden.signpost',
  'village.garden.trellis.0',
  'village.garden.trellis.1',
  'village.garden.trellis.2',
  'village.studio.bench',
  'village.studio.plant',
  'village.gallery.bench',
  'village.gallery.planter',
  'village.gallery.column.0',
  'village.gallery.column.1',
  'village.factory.crate.0',
  'village.factory.crate.1',
  'village.factory.barrel',
] as const

const FACTORY_PROP_IDS = [
  'factory.crate.0',
  'factory.crate.1',
  'factory.crate.2',
  'factory.barrel.0',
  'factory.barrel.1',
  'factory.door',
] as const

const STEP_IDS = ['school', 'garden', 'factory', 'studio', 'gallery'] as const

function solidById(model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL, id: string): SolidVolume {
  const solid = model.solids.find((entry) => entry.id === id)
  if (!solid) throw new Error(`missing solid ${id}`)
  return solid
}

function centre(shape: Footprint): { x: number; z: number } {
  return { x: shape.x, z: shape.z }
}

function extent(shape: Footprint): { hw: number; hd: number } {
  return shape.kind === 'box' ? { hw: shape.hw, hd: shape.hd } : { hw: shape.r, hd: shape.r }
}

function expectDescriptorSolid(
  model: typeof VILLAGE_MODEL | typeof FACTORY_MODEL,
  prop: WorldPropDescriptor,
) {
  const solid = solidById(model, prop.id)
  expect(solid.shape, prop.id).toEqual(prop.shape)
  expect(solid.bottom, prop.id).toBe(prop.bottom)
  expect(solid.top, prop.id).toBeCloseTo(prop.top, 9)
  expect(solid.camera, prop.id).toBe(prop.camera)
  expect(solid.category, prop.id).toBe(prop.category)
}

describe('solid village and factory props', () => {
  it('gives every required village prop class an aligned solid entry', () => {
    for (const id of VILLAGE_PROP_IDS) {
      const prop = VILLAGE_PROPS.find((entry) => entry.id === id)
      expect(prop, id).toBeDefined()
      if (prop) expectDescriptorSolid(VILLAGE_MODEL, prop)
    }
    for (const prop of VILLAGE_PROPS) expectDescriptorSolid(VILLAGE_MODEL, prop)
  })

  it('gives every required factory prop class an aligned solid entry', () => {
    for (const id of FACTORY_PROP_IDS) {
      const prop = FACTORY_PROPS.find((entry) => entry.id === id)
      expect(prop, id).toBeDefined()
      if (prop) expectDescriptorSolid(FACTORY_MODEL, prop)
    }
    for (const prop of FACTORY_PROPS) expectDescriptorSolid(FACTORY_MODEL, prop)
  })

  it('keeps an authored manifest for every protruding attachment and render consumer', () => {
    expect(AUTHORED_ATTACHMENTS.map(({ id }) => id)).toEqual([
      'village.school.door',
      'village.school.window.0',
      'village.school.window.1',
      'village.school.flowerbox.0',
      'village.school.flowerbox.1',
      'village.factory.door',
      'village.factory.window.0',
      'village.factory.window.1',
      'village.factory.window.2',
      'village.studio.door',
      'village.studio.window.0',
      'village.studio.window.1',
      'village.studio.flowerbox.0',
      'village.gallery.door',
      'village.gallery.window.0',
      'village.gallery.window.1',
      'village.gallery.flowerbox.0',
      'village.gallery.frame',
    ])
    for (const attachment of AUTHORED_ATTACHMENTS) {
      expect(AUTHORED_RENDER_CONSUMERS, attachment.id).toContain(attachment.renderConsumer)
      const solid = solidById(VILLAGE_MODEL, attachment.id)
      const bounds = partsBounds(attachment.parts)
      expect(solid.shape, attachment.id).toEqual({
        kind: 'box',
        x: (bounds.minX + bounds.maxX) / 2,
        z: (bounds.minZ + bounds.maxZ) / 2,
        hw: (bounds.maxX - bounds.minX) / 2,
        hd: (bounds.maxZ - bounds.minZ) / 2,
      })
      expect(solid.bottom, attachment.id).toBeCloseTo(bounds.minY, 9)
      expect(solid.top, attachment.id).toBeCloseTo(bounds.maxY, 9)
      expect(solid.category, attachment.id).toBe(attachment.category)
      for (const part of attachment.parts) {
        const half = partExtents(part)
        expect(part.position[1] - half.hh, `${attachment.id} part bottom`).toBeGreaterThanOrEqual(solid.bottom - 1e-9)
        expect(part.position[1] + half.hh, `${attachment.id} part top`).toBeLessThanOrEqual(solid.top + 1e-9)
      }
    }
    for (const prop of [...VILLAGE_PROPS, ...FACTORY_PROPS]) {
      if (prop.render.kind === 'authored') {
        expect(AUTHORED_RENDER_CONSUMERS, prop.id).toContain(prop.render.authoredBy)
      } else {
        expect(prop.render.visual, prop.id).toBeDefined()
      }
    }
    expect(AUTHORED_OVERHEAD.map(({ id }) => id)).toEqual([
      'village.school.sign',
      'village.school.awning',
      'village.factory.sign',
      'village.factory.awning',
      'village.factory.west.pipes',
      'village.factory.door.sun',
      'village.studio.sign',
      'village.studio.awning',
      'village.gallery.plaque',
      'factory.interior.pipes',
    ])
    for (const overhead of AUTHORED_OVERHEAD) {
      expect(AUTHORED_RENDER_CONSUMERS, overhead.id).toContain(overhead.renderConsumer)
      const bounds = partsBounds(overhead.parts)
      expect(bounds.minY, overhead.id).toBeGreaterThanOrEqual(1.7)
      expect(bounds.maxY, overhead.id).toBeGreaterThan(bounds.minY)
    }
  })

  it('derives WindowZ and WindowX solids from the authored frame and sill', () => {
    const zWindow = solidById(VILLAGE_MODEL, 'village.school.window.0')
    if (zWindow.shape.kind !== 'box') throw new Error('window solid must be a box')
    expect(zWindow.shape.x).toBeCloseTo(-2.2, 9)
    expect(zWindow.shape.z).toBeCloseTo(-14.53, 9)
    expect(zWindow.shape.hw).toBeCloseTo(0.95 / 2 + 0.12, 9)
    expect(zWindow.shape.hd).toBeCloseTo(0.11, 9)
    expect(zWindow.bottom).toBeCloseTo(1.9 - 0.95 / 2 - 0.13, 9)
    expect(zWindow.top).toBeCloseTo(1.9 + 0.95 / 2 + 0.08, 9)
    // Outward face is exactly 0.08 m proud of the wall face; no lower lip.
    expect(zWindow.shape.z + zWindow.shape.hd).toBeCloseTo(-14.5 + 0.08, 9)

    const xWindow = solidById(VILLAGE_MODEL, 'village.factory.window.2')
    if (xWindow.shape.kind !== 'box') throw new Error('window solid must be a box')
    expect(xWindow.shape.x).toBeCloseTo(10.03, 9)
    expect(xWindow.shape.z).toBeCloseTo(15.8, 9)
    expect(xWindow.shape.hw).toBeCloseTo(0.11, 9)
    expect(xWindow.shape.hd).toBeCloseTo(1 / 2 + 0.12, 9)
    expect(xWindow.bottom).toBeCloseTo(2 - 0.8 / 2 - 0.13, 9)
    expect(xWindow.top).toBeCloseTo(2 + 0.8 / 2 + 0.08, 9)
    expect(xWindow.shape.x - xWindow.shape.hw).toBeCloseTo(10 - 0.08, 9)
  })

  it('classifies the garden, studio, gallery and factory prop clusters', () => {
    const byId = new Map(VILLAGE_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const id of VILLAGE_PROP_IDS) {
      expect(byId.get(id)?.category, id).toBe('prop')
    }
    for (const id of ['village.studio.bench', 'village.studio.plant', 'village.gallery.bench', 'village.gallery.planter', 'village.gallery.column.0', 'village.gallery.column.1']) {
      expect(byId.get(id)?.camera, id).toBe(true)
    }
    expect(byId.get('village.garden.can')?.camera).toBe(true)
    expect(byId.get('village.garden.seedbench')?.camera).toBe(false)

    const factoryById = new Map(FACTORY_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const id of FACTORY_PROP_IDS) {
      expect(factoryById.get(id)?.category, id).toBe('prop')
    }
    expect(factoryById.get('factory.door')?.camera).toBe(false)
    for (const id of ['factory.crate.0', 'factory.crate.1', 'factory.crate.2', 'factory.barrel.0', 'factory.barrel.1']) {
      expect(factoryById.get(id)?.camera, id).toBe(true)
    }
  })

  it('models every solid bush and only the large stones', () => {
    const byId = new Map(VILLAGE_MODEL.solids.map((solid) => [solid.id, solid]))
    DECOR.bushes.forEach((bush, index) => {
      const solid = byId.get(`village.bush.${index}`)
      expect(solid?.category).toBe('vegetation')
      expect(solid?.camera).toBe(false)
      expect(solid?.shape).toEqual({
        kind: 'circle',
        x: bush.x,
        z: bush.z,
        r: bushSolidRadius(bush),
      })
      expect(solid?.top).toBeCloseTo(BUSH_SOLID_HEIGHT * bush.s, 9)
    })
    DECOR.stones.forEach((stone, index) => {
      const solid = byId.get(`village.stone.${index}`)
      if (isLargeStone(stone)) {
        expect(solid?.shape).toEqual({
          kind: 'circle',
          x: stone.x,
          z: stone.z,
          r: stoneSolidRadius(stone),
        })
        expect(solid?.camera).toBe(false)
      } else {
        expect(solid).toBeUndefined()
      }
    })
  })

  it('keeps factory barrels inside the wall inner faces', () => {
    const inner = {
      minX: FACTORY_BOUNDS.minX + 0.15,
      maxX: FACTORY_BOUNDS.maxX - 0.15,
      minZ: FACTORY_BOUNDS.minZ + 0.15,
      maxZ: FACTORY_BOUNDS.maxZ - 0.15,
    }
    for (const prop of FACTORY_PROPS.filter(({ id }) => id.startsWith('factory.barrel.'))) {
      for (const part of propRenderParts(prop)) {
        const half = partExtents(part)
        expect(part.position[0] - half.hw, `${prop.id} west`).toBeGreaterThanOrEqual(inner.minX - 1e-9)
        expect(part.position[0] + half.hw, `${prop.id} east`).toBeLessThanOrEqual(inner.maxX + 1e-9)
        expect(part.position[2] - half.hd, `${prop.id} north`).toBeGreaterThanOrEqual(inner.minZ - 1e-9)
        expect(part.position[2] + half.hd, `${prop.id} south`).toBeLessThanOrEqual(inner.maxZ + 1e-9)
      }
    }
  })

  it('keeps the studio plant outside the studio footprint', () => {
    const plant = solidById(VILLAGE_MODEL, 'village.studio.plant')
    const building = solidById(VILLAGE_MODEL, 'village.building.studio')
    expect(plant.shape.kind).toBe('circle')
    if (plant.shape.kind !== 'circle') return
    expect(distanceToPoint(building.shape, plant.shape)).toBeGreaterThan(plant.shape.r)
  })

  it('keeps the village barrel outside the factory building face', () => {
    const building = VILLAGE_MODEL.solids.find(({ id }) => id === 'village.building.factory')
    const prop = VILLAGE_PROPS.find(({ id }) => id === 'village.factory.barrel')
    if (!building || !prop) throw new Error('factory barrel fixture missing')
    const face = (building.shape.kind === 'box' ? building.shape.z - building.shape.hd : 0)
    for (const part of propRenderParts(prop)) {
      const half = partExtents(part)
      expect(part.position[2] + half.hd, `${prop.id} part`).toBeLessThanOrEqual(face + 1e-9)
    }
  })

  it('leaves flowers and grass decorative', () => {
    const ids = VILLAGE_MODEL.solids.map(({ id }) => id).join(' ')
    expect(ids).not.toMatch(/village\.decor|village\.flower\.|village\.grass\./i)
    expect(DECOR.flowers.length).toBeGreaterThan(0)
    expect(DECOR.grass.length).toBeGreaterThan(0)
  })

  it('contains every rendered prop part inside its solid descriptor', () => {
    for (const prop of [...VILLAGE_PROPS, ...FACTORY_PROPS]) {
      if (prop.render.kind !== 'descriptor') continue
      const parts = propRenderParts(prop)
      expect(parts.length, prop.id).toBeGreaterThan(0)
      for (const part of parts) {
        for (const [axis, value] of [['x', part.position[0]], ['y', part.position[1]], ['z', part.position[2]]] as const) {
          expect(Number.isFinite(value), `${prop.id} ${axis}`).toBe(true)
        }
        // Geometry-aware extents: boxes are full sizes, cylinders/cones use a
        // radius on x/z and a height on y, spheres use radii on every axis.
        const half = partExtents(part)
        expect(part.position[1] - half.hh, `${prop.id} part bottom`).toBeGreaterThanOrEqual(prop.bottom - 1e-9)
        expect(part.position[1] + half.hh, `${prop.id} part top`).toBeLessThanOrEqual(prop.top + 1e-9)
        if (prop.shape.kind === 'box') {
          expect(Math.abs(part.position[0] - prop.shape.x) + half.hw, `${prop.id} part x`).toBeLessThanOrEqual(prop.shape.hw + 1e-9)
          expect(Math.abs(part.position[2] - prop.shape.z) + half.hd, `${prop.id} part z`).toBeLessThanOrEqual(prop.shape.hd + 1e-9)
        } else {
          expect(
            Math.hypot(part.position[0] - prop.shape.x, part.position[2] - prop.shape.z) + Math.max(half.hw, half.hd),
            `${prop.id} part radius`,
          ).toBeLessThanOrEqual(prop.shape.r + 1e-9)
        }
      }
    }
  })
})

describe('single door and route source', () => {
  it('derives every trigger, face, approach and clearance from authoritative data', () => {
    expect(CLEARANCE_RADIUS).toBe(PLAYER_RADIUS + 0.25)
    expect(VILLAGE_ZONE_TRIGGERS.map(({ zone }) => zone)).toEqual([
      'school', 'garden', 'factory', 'studio', 'gallery',
    ])
    for (const trigger of VILLAGE_ZONE_TRIGGERS) {
      const door = VILLAGE_DOORS[trigger.zone as keyof typeof VILLAGE_DOORS]
      expect({ x: trigger.x, z: trigger.z }).toEqual(door.trigger)
      expect(VILLAGE_DOOR_APPROACHES[door.zone]).toEqual(door.approach)
      expect(DOOR_STEP_STACKS[door.zone]).toMatchObject({
        id: door.step.id,
        face: door.face,
        normal: door.normal,
        width: door.step.width,
        depth: door.step.depth,
      })
    }
    expect(FACTORY_DOOR_APPROACH).toEqual({
      x: 0,
      z: 5 - 0.3 / 2 - CLEARANCE_RADIUS,
    })
    expect(FACTORY_ROUTE_PATHS[0]?.points[0]).toEqual({ x: FACTORY_SPAWN.x, z: FACTORY_SPAWN.z })
  })
})

describe('door step stacks', () => {
  it('defines one two-riser stack per door', () => {
    expect(DOOR_STEP_STACK_LIST.map(({ id }) => id)).toEqual(
      STEP_IDS.map((zone) => `village.step.${zone}`),
    )
    for (const zone of STEP_IDS) expect(DOOR_STEP_STACKS[zone].id).toBe(`village.step.${zone}`)
  })

  it('keeps every riser at most 0.16 m and every landing at most 0.32 m', () => {
    for (const stack of DOOR_STEP_STACK_LIST) {
      const risers = doorStepRisers(stack)
      expect(risers.map(({ id }) => id)).toEqual([
        `${stack.id}.lower`,
        `${stack.id}.upper`,
      ])
      let previous = 0
      for (const riser of risers) {
        const rise = riser.top - previous
        expect(rise, `${riser.id} rise`).toBeGreaterThan(0)
        expect(rise, `${riser.id} rise`).toBeLessThanOrEqual(0.16 + 1e-9)
        previous = riser.top
      }
      expect(risers.at(-1)?.top).toBeLessThanOrEqual(0.32 + 1e-9)
    }
  })

  it('exposes every riser as a walkable step in the village model', () => {
    const surfaces = new Map(VILLAGE_MODEL.surfaces.map((surface) => [surface.id, surface]))
    for (const stack of DOOR_STEP_STACK_LIST) {
      for (const riser of doorStepRisers(stack)) {
        const surface = surfaces.get(riser.id)
        expect(surface, riser.id).toBeDefined()
        expect(surface?.category).toBe('step')
        expect(surface?.shape).toEqual(riser.shape)
        expect(surface?.top).toBeCloseTo(riser.top, 9)
      }
    }
  })

  it('lifts the player onto the 0.32 m landing and settles back to the ground', () => {
    for (const stack of DOOR_STEP_STACK_LIST) {
      const start = {
        x: stack.face.x + stack.normal.x * (stack.depth + 0.6),
        z: stack.face.z + stack.normal.z * (stack.depth + 0.6),
      }
      expect(freePoint(VILLAGE_MODEL, start, 0.4), `${stack.id} start`).toBe(true)
      let player = {
        position: { x: start.x, y: 0, z: start.z },
        velocity: { x: 0, z: 0 },
        yaw: 0,
      }
      let maxY = 0
      for (let frame = 0; frame < 80; frame += 1) {
        player = stepPlayer(
          player,
          { moveX: -stack.normal.x, moveZ: -stack.normal.z, run: true },
          0.05,
          VILLAGE_MODEL,
        )
        maxY = Math.max(maxY, player.position.y)
      }
      expect(maxY, `${stack.id} max feet height`).toBeCloseTo(0.32, 6)

      for (let frame = 0; frame < 80; frame += 1) {
        player = stepPlayer(
          player,
          { moveX: stack.normal.x, moveZ: stack.normal.z, run: true },
          0.05,
          VILLAGE_MODEL,
        )
      }
      expect(player.position.y, `${stack.id} step-down`).toBeCloseTo(0, 6)
    }
  })

  it('chains each 0.16 m riser below MAX_STEP_UP instead of stepping 0.32 m at once', () => {
    for (const stack of DOOR_STEP_STACK_LIST) {
      const risers = doorStepRisers(stack)
      const lower = risers[0]
      const upper = risers[1]
      if (!lower || !upper) throw new Error('two risers expected')
      let previous = 0
      for (const riser of risers) {
        expect(riser.top - previous, `${riser.id} relative rise`).toBeLessThanOrEqual(MAX_STEP_UP + 1e-9)
        previous = riser.top
      }
      expect(upper.top, `${stack.id} landing`).toBeCloseTo(0.32, 9)
      // The 0.32 m landing is not a direct step from the ground.
      expect(surfaceHeightAt(lower.shape.x, lower.shape.z, VILLAGE_MODEL.surfaces, 0)).toBeCloseTo(0.16, 6)
      expect(surfaceHeightAt(lower.shape.x, lower.shape.z, VILLAGE_MODEL.surfaces, 0.16)).toBeCloseTo(0.32, 6)
    }
  })
})

describe('interaction clearance and routes', () => {
  it('gives every interaction clearance a free 0.65 m circle', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      for (const clearance of model.interactionClearances) {
        for (const solid of model.solids) {
          expect(
            distanceToPoint(solid.shape, clearance),
            `${clearance.id} vs ${solid.id}`,
          ).toBeGreaterThanOrEqual(clearance.radius - 1e-9)
        }
      }
    }
  })

  it('aligns the bed/can solids with their authored geometry and trigger edges', () => {
    expect(GARDEN_BED).toEqual({ x: 18.3, z: -4.8 })
    expect(GARDEN_BED_HALF_WIDTH).toBe(GARDEN_BED_POST_OFFSET_X + GARDEN_BED_POST_HALF)
    expect(GARDEN_BED_HALF_DEPTH).toBe(GARDEN_BED_POST_OFFSET_Z + GARDEN_BED_POST_HALF)
    expect(GARDEN_BED_APPROACH.x).toBeCloseTo(GARDEN_BED.x - (GARDEN_BED_HALF_WIDTH + 0.8), 9)
    expect(GARDEN_BED_APPROACH.z).toBeCloseTo(-4.8, 9)
    const bed = solidById(VILLAGE_MODEL, 'village.garden.bed.0')
    expect(bed.shape).toMatchObject({
      kind: 'box',
      hw: GARDEN_BED_HALF_WIDTH,
      hd: GARDEN_BED_HALF_DEPTH,
    })
    expect(bed.top).toBe(GARDEN_BED_TOP)
    expect(distanceToPoint(bed.shape, GARDEN_BED_APPROACH)).toBeGreaterThanOrEqual(0.65)

    const spoutReach = Math.abs(GARDEN_CAN_SPOUT_CENTER_X)
      + Math.sin(GARDEN_CAN_SPOUT_TILT) * GARDEN_CAN_SPOUT_LENGTH / 2
      + GARDEN_CAN_SPOUT_RADIUS
    expect(GARDEN_CAN_RADIUS).toBeGreaterThanOrEqual(spoutReach)
    expect(GARDEN_CAN_TOP).toBeGreaterThanOrEqual(
      GARDEN_CAN_SPOUT_CENTER_Y
        + Math.cos(GARDEN_CAN_SPOUT_TILT) * GARDEN_CAN_SPOUT_LENGTH / 2
        + GARDEN_CAN_SPOUT_RADIUS,
    )
    expect(GARDEN_CAN_APPROACH.z).toBeGreaterThan(GARDEN_CAN.z)
    const can = solidById(VILLAGE_MODEL, 'village.garden.can')
    expect(can.shape.kind).toBe('circle')
    if (can.shape.kind === 'circle') expect(can.shape.r).toBe(GARDEN_CAN_RADIUS)
    expect(distanceToPoint(can.shape, GARDEN_CAN_APPROACH)).toBeGreaterThanOrEqual(0.65)
    expect(Math.hypot(GARDEN_CAN.x - GARDEN_CAN_APPROACH.x, GARDEN_CAN.z - GARDEN_CAN_APPROACH.z))
      .toBeLessThan(GARDEN_INTERACT_RANGE)
  })

  it('reaches every village anchor and door from the plaza with a 0.4 m body', () => {
    const reached = reachableFrom(VILLAGE_MODEL, { x: 0, z: 0 }, 0.4)
    for (const clearance of VILLAGE_MODEL.interactionClearances) {
      expect(freePoint(VILLAGE_MODEL, clearance, 0.4), `${clearance.id} free`).toBe(true)
      expect(reaches(reached, clearance), `${clearance.id} route`).toBe(true)
    }
    for (const path of VILLAGE_ROUTE_PATHS) {
      for (const point of path.points) {
        expect(freePoint(VILLAGE_MODEL, point, 0.4), `${path.id} free ${point.x},${point.z}`).toBe(true)
        expect(reaches(reached, point), `${path.id} waypoint ${point.x},${point.z}`).toBe(true)
      }
    }
  })

  it('reaches every factory station and the door from the spawn', () => {
    const reached = reachableFrom(FACTORY_MODEL, FACTORY_SPAWN, 0.4)
    for (const clearance of FACTORY_MODEL.interactionClearances) {
      expect(freePoint(FACTORY_MODEL, clearance, 0.4), `${clearance.id} free`).toBe(true)
      expect(reaches(reached, clearance), `${clearance.id} route`).toBe(true)
    }
    for (const path of FACTORY_ROUTE_PATHS) {
      for (const point of path.points) {
        expect(freePoint(FACTORY_MODEL, point, 0.4), `${path.id} free ${point.x},${point.z}`).toBe(true)
        expect(reaches(reached, point), `${path.id} waypoint ${point.x},${point.z}`).toBe(true)
      }
    }
  })

  it('keeps every door prompt reachable from its free approach', () => {
    for (const trigger of VILLAGE_ZONE_TRIGGERS) {
      const approach = VILLAGE_DOOR_APPROACHES[trigger.zone as keyof typeof VILLAGE_DOOR_APPROACHES]
      expect(approach, `${trigger.zone} approach`).toBeDefined()
      expect(
        Math.hypot(trigger.x - approach.x, trigger.z - approach.z),
        `${trigger.zone} trigger reach`,
      ).toBeLessThan(2.2)
    }
    expect(nearestFactoryInteraction({ x: 0, z: 4.35 }, 0)).toBe('door')
  })

  it('keeps all props and stations inside the physical room shell', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      const bounds = model.scene === 'factory' ? FACTORY_BOUNDS : model.bounds
      // Walls overlap the shell corners and the door stop sits on the wall
      // face; the remaining props/stations must fit the public shell.
      for (const solid of model.solids.filter(({ category, id }) => (
        category !== 'wall' && id !== 'factory.door'
      ))) {
        const { hw, hd } = extent(solid.shape)
        const point = centre(solid.shape)
        expect(point.x - hw, solid.id).toBeGreaterThanOrEqual(bounds.minX - 1e-9)
        expect(point.x + hw, solid.id).toBeLessThanOrEqual(bounds.maxX + 1e-9)
        expect(point.z - hd, solid.id).toBeGreaterThanOrEqual(bounds.minZ - 1e-9)
        expect(point.z + hd, solid.id).toBeLessThanOrEqual(bounds.maxZ + 1e-9)
      }
    }
  })
})

describe('prop penetration', () => {
  const propSolids = [
    ...VILLAGE_PROPS.map((prop) => ({ model: VILLAGE_MODEL, prop })),
    ...FACTORY_PROPS.map((prop) => ({ model: FACTORY_MODEL, prop })),
  ]

  it('never lets a diagonal solver step enter a new prop footprint', () => {
    for (const { model, prop } of propSolids) {
      const { hw, hd } = extent(prop.shape)
      const from = {
        x: prop.shape.x - hw - 1.25,
        z: prop.shape.z - hd - 1.25,
      }
      const end = resolveMove(
        from,
        { x: hw + 2.5, z: hd + 2.5 },
        [prop.shape],
        // Isolate the prop from the room's safety clamp; this case proves the
        // solver's box/circle corner handling, not the outer bounds.
        { minX: -50, maxX: 50, minZ: -50, maxZ: 50 },
        { radius: 0.4 },
      )
      expect(
        distanceToPoint(prop.shape, end),
        `${prop.id} diagonal penetration`,
      ).toBeGreaterThanOrEqual(0.4 - 1e-9)
    }
  })

  it('never lets a running player body enter a new prop from a free side', () => {
    const angles = Array.from({ length: 12 }, (_, index) => (index / 12) * Math.PI * 2)
    for (const { model, prop } of propSolids) {
      const { hw, hd } = extent(prop.shape)
      const distance = Math.max(hw, hd) + 1.9
      const start = angles
        .map((angle) => ({
          x: prop.shape.x + Math.cos(angle) * distance,
          z: prop.shape.z + Math.sin(angle) * distance,
        }))
        .find((point) => freePoint(model, point, 0.4))
      expect(start, `${prop.id} needs a free approach`).toBeDefined()
      if (!start) continue
      const dx = prop.shape.x - start.x
      const dz = prop.shape.z - start.z
      const length = Math.hypot(dx, dz)
      let player = {
        position: { x: start.x, y: 0, z: start.z },
        velocity: { x: 0, z: 0 },
        yaw: 0,
      }
      let closest = Number.POSITIVE_INFINITY
      for (let frame = 0; frame < 50; frame += 1) {
        player = stepPlayer(
          player,
          { moveX: dx / length, moveZ: dz / length, run: true },
          0.05,
          model,
        )
        closest = Math.min(
          closest,
          distanceToPoint(prop.shape, player.position),
        )
      }
      expect(closest, `${prop.id} walking penetration`).toBeGreaterThanOrEqual(0.4 - 1e-9)
    }
  })
})
