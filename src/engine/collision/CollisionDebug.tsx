import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { DoubleSide } from 'three'
import type { Group } from 'three'
import { getPlayerPose } from '../player/pose'
import { FACTORY_ROUTE_PATHS, VILLAGE_ROUTE_PATHS, type RoutePath } from '../worldRoutes'
import { collisionDebugEnabled } from './debugFlag'
import type { CameraVolume, Footprint, InteractionClearance, SolidVolume, WalkableSurface, WorldModel } from './modelTypes'

const SOLID_COLOUR = '#d64545'
const WALKABLE_COLOUR = '#3f9e58'
const CAMERA_COLOUR = '#3f6fd6'
const KEEP_INSIDE_COLOUR = '#28a8b8'
const CLEARANCE_COLOUR = '#e0b72f'
const ROUTE_COLOUR = '#2fd4e8'
const PLAYER_COLOUR = '#ffffff'

const DEBUG_DEPTH = 1000
const debugMaterial = {
  transparent: true,
  opacity: 0.85,
  depthTest: false,
  depthWrite: false,
} as const

function FootprintMesh({
  shape,
  y,
  height,
  colour,
  wireframe = false,
}: {
  shape: Footprint
  y: number
  height: number
  colour: string
  wireframe?: boolean
}) {
  if (shape.kind === 'circle') {
    return (
      <mesh position={[shape.x, y, shape.z]} renderOrder={DEBUG_DEPTH}>
        <cylinderGeometry args={[shape.r, shape.r, Math.max(height, 0.02), 20, 1, true]} />
        <meshBasicMaterial color={colour} wireframe {...debugMaterial} />
      </mesh>
    )
  }
  return (
    <mesh position={[shape.x, y, shape.z]} renderOrder={DEBUG_DEPTH}>
      <boxGeometry args={[shape.hw * 2, Math.max(height, 0.02), shape.hd * 2]} />
      <meshBasicMaterial color={colour} wireframe={wireframe} {...debugMaterial} />
    </mesh>
  )
}

function SolidDebug({ solid }: { solid: SolidVolume }) {
  const height = Math.max(0.02, solid.top - solid.bottom)
  return (
    <FootprintMesh
      shape={solid.shape}
      y={solid.bottom + height / 2}
      height={height}
      colour={SOLID_COLOUR}
      wireframe
    />
  )
}

function SurfaceDebug({ surface }: { surface: WalkableSurface }) {
  return (
    <mesh
      position={[surface.shape.x, surface.top + 0.01, surface.shape.z]}
      renderOrder={DEBUG_DEPTH}
    >
      <boxGeometry args={[surface.shape.hw * 2, 0.02, surface.shape.hd * 2]} />
      <meshBasicMaterial color={WALKABLE_COLOUR} wireframe {...debugMaterial} />
    </mesh>
  )
}

function CameraVolumeDebug({ volume }: { volume: CameraVolume }) {
  return (
    <mesh position={volume.position} renderOrder={DEBUG_DEPTH}>
      <boxGeometry args={volume.size} />
      <meshBasicMaterial
        color={volume.mode === 'keep-inside' ? KEEP_INSIDE_COLOUR : CAMERA_COLOUR}
        wireframe
        {...debugMaterial}
      />
    </mesh>
  )
}

function ClearanceDebug({ clearance }: { clearance: InteractionClearance }) {
  return (
    <mesh position={[clearance.x, 0.04, clearance.z]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={DEBUG_DEPTH}>
      <ringGeometry args={[Math.max(0, clearance.radius - 0.025), clearance.radius, 28]} />
      <meshBasicMaterial color={CLEARANCE_COLOUR} side={DoubleSide} {...debugMaterial} />
    </mesh>
  )
}

/** Cyan waypoint marker on the same route data the clearance audit walks. */
function RouteDebug({ id, point }: { id: string; point: { x: number; z: number } }) {
  return (
    <mesh
      name={id}
      position={[point.x, 0.06, point.z]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={DEBUG_DEPTH}
    >
      <ringGeometry args={[0.1, 0.16, 18]} />
      <meshBasicMaterial color={ROUTE_COLOUR} side={DoubleSide} {...debugMaterial} />
    </mesh>
  )
}

function routeDebugList(model: WorldModel): readonly RoutePath[] {
  return model.scene === 'factory' ? FACTORY_ROUTE_PATHS : VILLAGE_ROUTE_PATHS
}

function waypointCount(routes: readonly RoutePath[]): number {
  return routes.reduce((total, route) => total + route.points.length, 0)
}

function legendText(model: WorldModel, routes: readonly RoutePath[]): string {
  return `solids ${model.solids.length} · walkable ${model.surfaces.length}`
    + ` · camera ${model.cameraVolumes.length} · clearance ${model.interactionClearances.length}`
    + ` · routes ${waypointCount(routes)}`
}

function PlayerFootprint() {
  const ref = useRef<Group>(null)
  useFrame(() => {
    const pose = getPlayerPose()
    ref.current?.position.set(pose.x, (pose.y ?? 0) + 0.05, pose.z)
  })
  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={DEBUG_DEPTH + 1}>
        <ringGeometry args={[0.36, 0.4, 28]} />
        <meshBasicMaterial color={PLAYER_COLOUR} side={DoubleSide} {...debugMaterial} />
      </mesh>
    </group>
  )
}

/**
 * Dev/test-only wireframe overlay for the same `WorldModel` the player
 * consumes. Camera blockers still come from the 11B.1 projection. It is a pure
 * read: no collision, camera or input writes.
 */
export function CollisionDebug({ model }: { model: WorldModel }) {
  const search = typeof window === 'undefined' ? '' : window.location.search
  if (!collisionDebugEnabled(import.meta.env.DEV, import.meta.env.VITE_TEST_HOOKS, search)) return null
  const routes = routeDebugList(model)

  return (
    <group name="collision-debug">
      {model.solids.map((solid) => <SolidDebug key={solid.id} solid={solid} />)}
      {model.surfaces.map((surface) => <SurfaceDebug key={surface.id} surface={surface} />)}
      {model.cameraVolumes.map((volume) => <CameraVolumeDebug key={volume.id} volume={volume} />)}
      {model.interactionClearances.map((clearance) => (
        <ClearanceDebug key={clearance.id} clearance={clearance} />
      ))}
      {routes.flatMap((route) => route.points.map((point, index) => (
        <RouteDebug key={`${route.id}.${index}`} id={`route.${route.id}.${index}`} point={point} />
      )))}
      <PlayerFootprint />
      <Html position={[0, 3.4, 0]} center style={{ pointerEvents: 'none' }}>
        <div
          className="collision-debug-legend"
          data-collision-debug="1"
          style={{
            background: 'rgba(20, 26, 20, 0.82)',
            borderRadius: '0.25rem',
            color: '#f8f4e6',
            fontFamily: 'monospace',
            fontSize: '0.7rem',
            lineHeight: 1.4,
            padding: '0.25rem 0.5rem',
            whiteSpace: 'nowrap',
          }}
        >
          {legendText(model, routes)}
        </div>
      </Html>
    </group>
  )
}
