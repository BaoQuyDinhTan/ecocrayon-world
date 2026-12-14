import { describe, expect, it } from 'vitest'
import { cameraBlockerBoxes } from '../../../src/engine/camera/cameraBlockers'
import { distanceToPoint } from '../../../src/engine/collision/colliders'
import { collisionDebugEnabled } from '../../../src/engine/collision/debugFlag'
import type { CameraVolume, WorldModel } from '../../../src/engine/collision/modelTypes'
import {
  FACTORY_MODEL,
  VILLAGE_MODEL,
  modelForScene,
} from '../../../src/engine/collision/worldModels'
import { FACTORY_BOUNDS, FACTORY_STATIONS } from '../../../src/game/factory'
import {
  GARDEN_FENCE,
  GARDEN_GATE_PILLARS,
  GARDEN_GATE_SIGN_BOX,
  HERO_FOOTPRINTS,
  TREE_SPOTS,
} from '../../../src/engine/worldLayout'

const HERO_SOLID_ZONES = ['school', 'factory', 'studio', 'gallery'] as const

function blockerBoxKey({ position, size }: { position: readonly number[]; size: readonly number[] }): string {
  return `${position.join(':')}|${size.join(':')}`
}

function cameraVolumeKey({ position, size }: CameraVolume): string {
  return `${position.join(':')}|${size.join(':')}`
}

function expectCameraBlockersCovered(model: WorldModel, boxes: readonly { position: readonly number[]; size: readonly number[] }[]) {
  const represented = new Set([
    ...model.cameraVolumes
      .filter((volume) => volume.mode === 'blocker')
      .map((volume) => cameraVolumeKey(volume)),
    ...model.solids
      .filter((solid) => solid.camera)
      .map((solid) => {
        const height = Math.max(0.02, solid.top - solid.bottom)
        const y = solid.bottom + height / 2
        const halfX = solid.shape.kind === 'box' ? solid.shape.hw : solid.shape.r
        const halfZ = solid.shape.kind === 'box' ? solid.shape.hd : solid.shape.r
        return blockerBoxKey({
          position: [solid.shape.x, y, solid.shape.z],
          size: [halfX * 2, height, halfZ * 2],
        })
      }),
  ])
  for (const box of boxes) {
    expect(represented.has(blockerBoxKey(box))).toBe(true)
  }
}

describe('world collision model', () => {
  it('gives every solid and camera volume a stable unique id', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      const solidIds = model.solids.map(({ id }) => id)
      const volumeIds = model.cameraVolumes.map(({ id }) => id)
      expect(new Set(solidIds).size).toBe(solidIds.length)
      expect(new Set(volumeIds).size).toBe(volumeIds.length)
      for (const id of solidIds) expect(id.length).toBeGreaterThan(0)
      for (const id of volumeIds) expect(id.length).toBeGreaterThan(0)
    }
  })

  it('derives the structural village solids directly from the published layout', () => {
    const byId = new Map(VILLAGE_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const zone of HERO_SOLID_ZONES) {
      expect(byId.get(`village.building.${zone}`)?.shape)
        .toMatchObject(HERO_FOOTPRINTS[zone])
    }
    GARDEN_FENCE.forEach((rect, index) => {
      expect(byId.get(`village.garden.fence.${index}`)?.shape).toMatchObject(rect)
    })
    GARDEN_GATE_PILLARS.forEach((rect, index) => {
      const solid = byId.get(`village.garden.pillar.${index}`)
      expect(solid?.shape).toMatchObject(rect)
      expect(solid?.category).toBe('fence')
    })
    TREE_SPOTS.forEach((tree, index) => {
      expect(byId.get(`village.tree.${index}`)?.shape).toEqual({
        kind: 'circle',
        x: tree.x,
        z: tree.z,
        r: 0.5 * tree.s,
      })
    })
  })

  it('classifies the four walled hero buildings, the garden fence, and every tree trunk', () => {
    const byId = new Map(VILLAGE_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const zone of HERO_SOLID_ZONES) {
      const solid = byId.get(`village.building.${zone}`)
      expect(solid?.category).toBe('building')
      expect(solid?.camera).toBe(true)
      expect(solid?.top).toBeGreaterThan(1.7)
    }

    // The garden is a fenced plot, not a solid building block: its perimeter,
    // pillars, and locked gate are the physical entries.
    expect(VILLAGE_MODEL.solids.filter(({ id }) => id.startsWith('village.garden.fence.')))
      .toHaveLength(GARDEN_FENCE.length)
    expect(VILLAGE_MODEL.solids.filter(({ id }) => id.startsWith('village.garden.pillar.')))
      .toHaveLength(GARDEN_GATE_PILLARS.length)
    expect(VILLAGE_MODEL.solids.filter(({ id }) => id.startsWith('village.tree.')))
      .toHaveLength(TREE_SPOTS.length)
  })

  it('represents factory stations and walls as solid volumes', () => {
    const byId = new Map(FACTORY_MODEL.solids.map((solid) => [solid.id, solid]))
    for (const station of FACTORY_STATIONS) {
      const solid = byId.get(`factory.station.${station.id}`)
      expect(solid?.category).toBe('station')
      expect(solid?.camera).toBe(true)
      expect(solid?.shape.kind).toBe('box')
    }
    const walls = FACTORY_MODEL.solids.filter(({ category }) => category === 'wall')
    expect(walls.length).toBeGreaterThanOrEqual(4)
    for (const wall of walls) {
      expect(wall.camera).toBe(true)
      expect(wall.top).toBeGreaterThan(2)
    }
  })

  it('keeps every walkable surface a positive landing of at most 0.32 m', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      expect(model.surfaces.length).toBeGreaterThan(0)
      for (const surface of model.surfaces) {
        expect(surface.shape.kind).toBe('box')
        expect(surface.top).toBeGreaterThan(0)
        expect(surface.top).toBeLessThanOrEqual(0.32 + 1e-9)
      }
    }
  })

  it('represents every existing village camera blocker as a camera volume', () => {
    expectCameraBlockersCovered(VILLAGE_MODEL, cameraBlockerBoxes(true))
    expectCameraBlockersCovered(modelForScene('village', false), cameraBlockerBoxes(false))
  })

  it('projects independent factory wall and station camera boxes from the published constants', () => {
    const roomWidth = FACTORY_BOUNDS.maxX - FACTORY_BOUNDS.minX
    const roomDepth = FACTORY_BOUNDS.maxZ - FACTORY_BOUNDS.minZ
    const wallThickness = 0.3
    const wallHeight = 4
    const overlap = 0.4
    const expected = [
      { position: [0, wallHeight / 2, FACTORY_BOUNDS.minZ], size: [roomWidth + overlap, wallHeight, wallThickness] },
      { position: [0, wallHeight / 2, FACTORY_BOUNDS.maxZ], size: [roomWidth + overlap, wallHeight, wallThickness] },
      { position: [FACTORY_BOUNDS.minX, wallHeight / 2, 0], size: [wallThickness, wallHeight, roomDepth] },
      { position: [FACTORY_BOUNDS.maxX, wallHeight / 2, 0], size: [wallThickness, wallHeight, roomDepth] },
      ...FACTORY_STATIONS.map(({ x, z }) => ({
        position: [x, 0.8, z],
        size: [1.3, 1.6, 1.0],
      })),
    ]
    const blockers = FACTORY_MODEL.cameraVolumes.filter(({ mode }) => mode === 'blocker')
    const represented = new Set(blockers.map((volume) => cameraVolumeKey(volume)))
    for (const box of expected) {
      expect(represented.has(blockerBoxKey(box))).toBe(true)
    }

    // Four walls, eight station stands, and the ceiling blocker; no extras.
    expect(blockers).toHaveLength(expected.length + 1)
  })

  it('models the factory keep-inside volume and a ceiling blocker exactly', () => {
    const keepInside = FACTORY_MODEL.cameraVolumes.filter(({ mode }) => mode === 'keep-inside')
    expect(keepInside).toHaveLength(1)
    expect(keepInside[0]).toMatchObject({
      id: 'factory.camera.room',
      position: [0, 2.025, 0],
      size: [13.5, 3.25, 9.5],
    })

    const ceiling = FACTORY_MODEL.cameraVolumes.find(({ id }) => id === 'factory.camera.ceiling')
    expect(ceiling).toEqual({
      id: 'factory.camera.ceiling',
      position: [0, 4.1, 0],
      size: [14.6, 0.2, 10.6],
      mode: 'blocker',
    })
  })

  it('adds the gate bar and its visible sign solid only while the garden is locked', () => {
    const locked = modelForScene('village', false)
    const open = modelForScene('village', true)
    expect(locked.solids.some(({ id }) => id === 'village.gate.bar')).toBe(true)
    expect(open.solids.some(({ id }) => id === 'village.gate.bar')).toBe(false)
    expect(open).toBe(VILLAGE_MODEL)

    const sign = locked.solids.find(({ id }) => id === 'village.gate.sign')
    expect(sign?.shape).toMatchObject({
      x: GARDEN_GATE_SIGN_BOX.position[0],
      z: GARDEN_GATE_SIGN_BOX.position[2],
      hw: GARDEN_GATE_SIGN_BOX.size[0] / 2,
      hd: GARDEN_GATE_SIGN_BOX.size[2] / 2,
    })
    expect(sign?.bottom).toBeCloseTo(
      GARDEN_GATE_SIGN_BOX.position[1] - GARDEN_GATE_SIGN_BOX.size[1] / 2,
      9,
    )
    expect(sign?.top).toBeCloseTo(
      GARDEN_GATE_SIGN_BOX.position[1] + GARDEN_GATE_SIGN_BOX.size[1] / 2,
      9,
    )
    expect(open.solids.some(({ id }) => id === 'village.gate.sign')).toBe(false)
  })

  it('gives every interaction anchor a free 0.65 m circle outside every solid', () => {
    for (const model of [VILLAGE_MODEL, FACTORY_MODEL]) {
      expect(model.interactionClearances.length).toBeGreaterThan(0)
      const ids = model.interactionClearances.map(({ id }) => id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const clearance of model.interactionClearances) {
        expect(clearance.radius).toBe(0.65)
        for (const solid of model.solids) {
          expect(distanceToPoint(solid.shape, clearance)).toBeGreaterThanOrEqual(clearance.radius - 1e-9)
        }
      }
    }
  })
})

describe('collision debug guard', () => {
  it('requires both a dev/hooks build and the explicit query flag', () => {
    expect(collisionDebugEnabled(true, undefined, '?collisionDebug=1')).toBe(true)
    expect(collisionDebugEnabled(false, '1', '?collisionDebug=1')).toBe(true)
    expect(collisionDebugEnabled(true, undefined, '?collisionDebug=0')).toBe(false)
    expect(collisionDebugEnabled(true, undefined, '')).toBe(false)
    expect(collisionDebugEnabled(false, undefined, '?collisionDebug=1')).toBe(false)
    expect(collisionDebugEnabled(false, '0', '?collisionDebug=1')).toBe(false)
  })
})
