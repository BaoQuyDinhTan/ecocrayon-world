import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { FactoryStepId } from '../../game/types'
import { useGame } from '../../game/store'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { palette } from '../../theme'

/** One-shot placeholder timings for the wired stations. */
const DROP_SECONDS = 0.7
const SPRAY_SECONDS = 0.6
const DROP_HEIGHT = 1.2
const CARROT_REST_Y = 1.47

/**
 * Placeholder machine effects for the stations that are wired so far: the
 * carrot drops onto the receive tray once and the wash spray plays once. All
 * motion mutates refs inside `useFrame` with the frame delta; a completion is
 * detected from the save-derived `done` flag, so nothing here writes state.
 * Reduced motion skips the travel and shows the resting/single-frame result.
 */
export function MachineFx({ step, done }: { step: FactoryStepId; done: boolean }) {
  const reducedMotion = useReducedMotion(useGame((store) => store.state.settings.reducedMotion))
  const carrotRef = useRef<Group>(null)
  const sprayRef = useRef<Group>(null)
  // Infinity means "has not started"; a fresh completion resets it to zero.
  const elapsed = useRef(Number.POSITIVE_INFINITY)
  const wasDone = useRef(done)

  useFrame((_, delta) => {
    if (step !== 'receive' && step !== 'wash') return
    const dt = Math.min(delta, 0.1)
    if (done && !wasDone.current) elapsed.current = 0
    wasDone.current = done

    if (step === 'receive') {
      const carrot = carrotRef.current
      if (!carrot) return
      if (!done) {
        carrot.visible = false
        return
      }
      elapsed.current = Math.min(elapsed.current + dt, DROP_SECONDS)
      const progress = reducedMotion ? 1 : elapsed.current / DROP_SECONDS
      const eased = 1 - (1 - progress) ** 2
      carrot.visible = true
      carrot.position.set(0, CARROT_REST_Y + (1 - eased) * DROP_HEIGHT, 0)
      carrot.rotation.z = (1 - eased) * -0.5
      return
    }

    const spray = sprayRef.current
    if (!spray) return
    if (!done || elapsed.current >= SPRAY_SECONDS) {
      spray.visible = false
      return
    }
    elapsed.current = Math.min(elapsed.current + dt, SPRAY_SECONDS)
    const progress = elapsed.current / SPRAY_SECONDS
    spray.visible = true
    spray.scale.setScalar(reducedMotion ? 1 : 0.4 + progress * 1.1)
  })

  if (step === 'receive') {
    return (
      <group>
        <mesh position={[0, 1.39, 0]}>
          <boxGeometry args={[0.58, 0.06, 0.4]} />
          <meshLambertMaterial color={palette.sun} />
        </mesh>
        <group ref={carrotRef} visible={false} position={[0, CARROT_REST_Y, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.1, 0.34, 8]} />
            <meshLambertMaterial color={palette.carrot} />
          </mesh>
          <mesh position={[0.2, 0.06, 0]}>
            <sphereGeometry args={[0.06, 6, 4]} />
            <meshLambertMaterial color={palette.leaf} />
          </mesh>
        </group>
      </group>
    )
  }

  if (step === 'wash') {
    return (
      <group ref={sprayRef} visible={false} position={[0, 1.72, 0]}>
        <mesh>
          <sphereGeometry args={[0.16, 8, 6]} />
          <meshLambertMaterial color={palette.sky} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.12, 0.3, 8]} />
          <meshLambertMaterial color={palette.sky} />
        </mesh>
      </group>
    )
  }

  return null
}
