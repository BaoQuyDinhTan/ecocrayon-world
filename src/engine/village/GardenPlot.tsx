import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { growthStage } from '../../game/garden'
import { useActiveSave } from '../../game/session'
import { useGame } from '../../game/store'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { palette } from '../../theme'
import { GARDEN_BED } from './gardenPoints'

/** The decorative bed's top face; growth sits just above it. */
const BED_TOP_Y = 0.5
const POP_SECONDS = 0.6
const HARVEST_SECONDS = 0.6

/** The planted seed's soil mound; an unplanted bed renders nothing here. */
function Mound() {
  return (
    <group>
      <mesh position={[0, 0.03, 0]} scale={[0.72, 0.14, 0.46]}>
        <sphereGeometry args={[0.5, 12, 8]} />
        <meshLambertMaterial color={palette.ink} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.06, 8, 6]} />
        <meshLambertMaterial color={palette.sun} />
      </mesh>
    </group>
  )
}

function Leaf({ x, y, z, tilt }: { x: number; y: number; z: number; tilt: number }) {
  return (
    <mesh position={[x, y, z]} rotation={[0, 0, tilt]} scale={[0.16, 0.06, 0.1]}>
      <sphereGeometry args={[0.5, 8, 6]} />
      <meshLambertMaterial color={palette.leaf} />
    </mesh>
  )
}

function Sprout() {
  return (
    <group>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.025, 0.035, 0.36, 6]} />
        <meshLambertMaterial color={palette.leaf} />
      </mesh>
      <Leaf x={-0.1} y={0.34} z={0} tilt={0.6} />
      <Leaf x={0.1} y={0.34} z={0} tilt={-0.6} />
    </group>
  )
}

function Leafy({ ready }: { ready: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 0.34, 6]} />
        <meshLambertMaterial color={palette.leaf} />
      </mesh>
      <Leaf x={-0.16} y={0.36} z={0.04} tilt={0.7} />
      <Leaf x={0.16} y={0.36} z={-0.04} tilt={-0.7} />
      <Leaf x={0} y={0.42} z={0.12} tilt={0.15} />
      <Leaf x={0} y={0.42} z={-0.12} tilt={-0.15} />
      {ready && (
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.11, 0.18, 8]} />
          <meshLambertMaterial color={palette.carrot} />
        </mesh>
      )}
    </group>
  )
}

function Carrot() {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.12, 0.42, 8]} />
        <meshLambertMaterial color={palette.carrot} />
      </mesh>
      <Leaf x={0} y={0.24} z={0} tilt={0.3} />
    </group>
  )
}

/**
 * Presentational growth on the garden bed. The four stages follow the pure
 * `growthStage`; a short scale pop on change and a harvest arc use refs and
 * frame delta, never React state. It reads the active save (practice clone or
 * durable) and never writes.
 */
export function GardenPlot() {
  const save = useActiveSave()
  const { planted } = save.inventory
  const stage = growthStage(save)
  const reducedMotion = useReducedMotion(useGame((store) => store.state.settings.reducedMotion))
  const growthRef = useRef<Group>(null)
  const carrotRef = useRef<Group>(null)
  const previousStage = useRef(stage)
  const previousPlanted = useRef(planted)
  const popElapsed = useRef(POP_SECONDS)
  const harvestElapsed = useRef(HARVEST_SECONDS)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    if (previousStage.current !== stage || previousPlanted.current !== planted) {
      // Only a ready bed emptied by the harvest plays the short arc.
      if (previousPlanted.current && !planted && previousStage.current === 3 && !reducedMotion) {
        harvestElapsed.current = 0
        if (carrotRef.current) carrotRef.current.visible = true
      }
      previousStage.current = stage
      previousPlanted.current = planted
      // Planting and each watering both pop the new growth, so no stage
      // appears at full scale before its animation starts.
      popElapsed.current = reducedMotion ? POP_SECONDS : 0
    }

    if (popElapsed.current < POP_SECONDS) {
      popElapsed.current = Math.min(POP_SECONDS, popElapsed.current + dt)
    }
    const pop = popElapsed.current / POP_SECONDS
    const eased = 1 - (1 - pop) ** 3
    if (growthRef.current) growthRef.current.scale.setScalar(0.6 + 0.4 * eased)

    if (harvestElapsed.current < HARVEST_SECONDS) {
      harvestElapsed.current = Math.min(HARVEST_SECONDS, harvestElapsed.current + dt)
      const t = harvestElapsed.current / HARVEST_SECONDS
      const carrot = carrotRef.current
      if (carrot) {
        carrot.visible = true
        carrot.position.set(0.7 * t, 0.35 + Math.sin(Math.PI * t) * 1.1, 0.25 * t)
        carrot.rotation.z = -t * Math.PI * 0.6
      }
    } else if (carrotRef.current) {
      carrotRef.current.visible = false
    }
  })

  return (
    <group position={[GARDEN_BED.x, BED_TOP_Y, GARDEN_BED.z]}>
      <group ref={growthRef}>
        {planted && stage === 0 && <Mound />}
        {stage === 1 && <Sprout />}
        {stage === 2 && <Leafy ready={false} />}
        {stage === 3 && <Leafy ready />}
      </group>
      <group ref={carrotRef} visible={false} position={[0, 0.35, 0]}>
        <Carrot />
      </group>
    </group>
  )
}
