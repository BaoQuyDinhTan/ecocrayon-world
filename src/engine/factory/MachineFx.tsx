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
const CUT_SECONDS = 0.45
const DROP_HEIGHT = 1.2
const CARROT_REST_Y = 1.47
const CUT_SLICES = [-0.21, -0.07, 0.07, 0.21] as const

/**
 * Placeholder machine effects for the stations that are wired so far: the
 * carrot drops onto the receive tray once, the wash spray plays once, and the
 * cut slices pop once. All motion mutates refs inside `useFrame` with the
 * frame delta; a completion is detected from the save-derived `done` flag, so
 * nothing here writes state. Reduced motion skips the travel and shows the
 * resting/single-frame result.
 */
export function MachineFx({ step, done }: { step: FactoryStepId; done: boolean }) {
  const reducedMotion = useReducedMotion(useGame((store) => store.state.settings.reducedMotion))
  const carrotRef = useRef<Group>(null)
  const sprayRef = useRef<Group>(null)
  const slicesRef = useRef<Group>(null)
  // Infinity means "has not started"; a fresh completion resets it to zero.
  const elapsed = useRef(Number.POSITIVE_INFINITY)
  // Explicit null means "not started" for cut; it can never yield NaN/Infinity.
  const cutElapsed = useRef<number | null>(done ? CUT_SECONDS : null)
  const wasDone = useRef(done)

  useFrame((_, delta) => {
    if (step !== 'receive' && step !== 'wash' && step !== 'cut') return
    const dt = Math.min(delta, 0.1)
    if (done && !wasDone.current) {
      elapsed.current = 0
      cutElapsed.current = 0
    }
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

    if (step === 'cut') {
      const slices = slicesRef.current
      if (!slices) return
      if (!done) {
        slices.visible = false
        cutElapsed.current = null
        return
      }
      // A save-reloaded done station starts at the resting frame; a fresh
      // completion starts at zero and pops in over CUT_SECONDS.
      const started = cutElapsed.current ?? CUT_SECONDS
      cutElapsed.current = Math.min(started + dt, CUT_SECONDS)
      const progress = reducedMotion ? 1 : cutElapsed.current / CUT_SECONDS
      const scale = 0.55 + progress * 0.45
      slices.visible = true
      slices.scale.set(scale, scale, 1)
      slices.position.y = 1.4 + (1 - progress) * 0.22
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

  if (step === 'cut') {
    return (
      <group ref={slicesRef} visible={false} position={[0, 1.4, 0]}>
        {CUT_SLICES.map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.05, 10]} />
            <meshLambertMaterial color={palette.carrot} />
          </mesh>
        ))}
      </group>
    )
  }

  return null
}
