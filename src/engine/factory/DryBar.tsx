import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import type { Group, Mesh } from 'three'
import { DRY_SECONDS, type DryTimer } from '../../game/dryBar'
import { FACTORY_STATIONS } from '../../game/factory'
import { artPalette } from '../../theme'

const BAR_HEIGHT = 0.78
const DRY_STATION = FACTORY_STATIONS.find(({ id }) => id === 'dry')

/**
 * The dry station's 2 s gauge. It is mounted on the right-hand side of the
 * station backboard, above the worktop, so the avatar's head cannot occlude it
 * in the default third-person view. It owns no React state: the trigger mutates
 * the shared timer ref and this component only writes the fill and marker
 * scales from that ref on each frame.
 */
export function DryBar({ timerRef }: { timerRef: RefObject<DryTimer> }) {
  const groupRef = useRef<Group>(null)
  const fillRef = useRef<Mesh>(null)
  const markerRef = useRef<Mesh>(null)
  const position = DRY_STATION ?? { x: 0, z: 0 }

  useFrame(() => {
    const group = groupRef.current
    const fill = fillRef.current
    const marker = markerRef.current
    if (!group || !fill || !marker) return

    const timer = timerRef.current
    if (timer.phase === 'idle') {
      group.visible = false
      fill.scale.y = 0.0001
      fill.position.y = -BAR_HEIGHT / 2
      marker.position.y = -BAR_HEIGHT / 2
      return
    }

    const progress = timer.phase === 'complete' ? 1 : Math.min(timer.elapsed / DRY_SECONDS, 1)
    group.visible = true
    fill.scale.y = Math.max(progress, 0.0001)
    fill.position.y = -BAR_HEIGHT / 2 + (BAR_HEIGHT * progress) / 2
    marker.position.y = -BAR_HEIGHT / 2 + BAR_HEIGHT * progress
  })

  return (
    <group ref={groupRef} visible={false} position={[position.x + 0.48, 1.58, position.z + 0.45]}>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[0.3, BAR_HEIGHT + 0.12, 0.06]} />
        <meshStandardMaterial color={artPalette.ink} roughness={0.8} metalness={0} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.24, BAR_HEIGHT, 0.04]} />
        <meshStandardMaterial color={artPalette.plasterCool} roughness={0.95} metalness={0} />
      </mesh>
      <mesh ref={fillRef} position={[0, -BAR_HEIGHT / 2, 0.05]}>
        <boxGeometry args={[0.18, BAR_HEIGHT, 0.03]} />
        <meshStandardMaterial
          color={artPalette.carrot}
          emissive={artPalette.carrot}
          emissiveIntensity={0.25}
          roughness={0.7}
          metalness={0}
        />
      </mesh>
      <mesh ref={markerRef} position={[0, -BAR_HEIGHT / 2, 0.08]}>
        <boxGeometry args={[0.26, 0.035, 0.03]} />
        <meshStandardMaterial color={artPalette.sun} emissive={artPalette.sun} emissiveIntensity={0.4} roughness={0.6} metalness={0} />
      </mesh>
      <mesh position={[0, BAR_HEIGHT / 2 + 0.1, 0]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshStandardMaterial color={artPalette.sun} emissive={artPalette.sun} emissiveIntensity={0.5} roughness={0.6} metalness={0} />
      </mesh>
    </group>
  )
}
