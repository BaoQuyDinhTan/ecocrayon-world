import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import type { Group, Mesh } from 'three'
import { DRY_SECONDS, type DryTimer } from '../../game/dryBar'
import { FACTORY_STATIONS } from '../../game/factory'
import { palette } from '../../theme'

const BAR_WIDTH = 1.1
const DRY_STATION = FACTORY_STATIONS.find(({ id }) => id === 'dry')

/**
 * The dry station's 2 s fill indicator. It owns no React state: the trigger
 * mutates the shared timer ref and this component only writes the fill mesh's
 * scale/position from that ref on each frame. Leaving the station resets the
 * timer to idle, which hides the bar and resets the fill on re-entry.
 */
export function DryBar({ timerRef }: { timerRef: RefObject<DryTimer> }) {
  const groupRef = useRef<Group>(null)
  const fillRef = useRef<Mesh>(null)
  const position = DRY_STATION ?? { x: 0, z: 0 }

  useFrame(() => {
    const group = groupRef.current
    const fill = fillRef.current
    if (!group || !fill) return

    const timer = timerRef.current
    if (timer.phase === 'idle') {
      group.visible = false
      fill.scale.x = 0
      fill.position.x = -BAR_WIDTH / 2
      return
    }

    const progress = timer.phase === 'complete' ? 1 : Math.min(timer.elapsed / DRY_SECONDS, 1)
    group.visible = true
    fill.scale.x = Math.max(progress, 0.0001)
    fill.position.x = -BAR_WIDTH / 2 + (BAR_WIDTH * progress) / 2
  })

  return (
    <group ref={groupRef} visible={false} position={[position.x, 1.46, position.z + 0.55]}>
      <mesh>
        <boxGeometry args={[BAR_WIDTH + 0.12, 0.18, 0.05]} />
        <meshLambertMaterial color={palette.ink} />
      </mesh>
      <mesh ref={fillRef} position={[-BAR_WIDTH / 2, 0, 0.01]}>
        <boxGeometry args={[BAR_WIDTH, 0.1, 0.06]} />
        <meshLambertMaterial color={palette.carrot} emissive={palette.carrot} emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}
