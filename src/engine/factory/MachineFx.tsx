import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { FACTORY_COLOURS } from '../../game/data/factoryProcess'
import type { FactoryStepId } from '../../game/types'
import { useGame } from '../../game/store'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { palette } from '../../theme'

/** One-shot placeholder timings for the wired stations. */
const DROP_SECONDS = 0.7
const SPRAY_SECONDS = 0.6
const CUT_SECONDS = 0.45
const GRIND_SECONDS = 0.85
const POUR_SECONDS = 1.5
const PACK_SECONDS = 0.55
const PACK_LID_OPEN = -0.95
const DROP_HEIGHT = 1.2
const CARROT_REST_Y = 1.47
const CUT_SLICES = [-0.21, -0.07, 0.07, 0.21] as const
const POWDER_OFFSETS = [-0.18, -0.06, 0.06, 0.18] as const
const GRIND_TOP_Y = 1.54
const GRIND_REST_Y = 1.36
const MIX_POT_OFFSETS = [-0.4, 0, 0.4] as const
const MIX_BUBBLES = [0, Math.PI * 2 / 3, Math.PI * 4 / 3] as const

/**
 * Placeholder machine effects for the wired stations: the carrot drops onto
 * the receive tray once, the wash spray plays once, the cut slices pop once,
 * grind powder filters down once, mix shows three pots with a swirling vat in
 * the ephemeral colour, pour fills the mould over 1.5 s, and pack closes the
 * box lid. All motion mutates refs inside `useFrame` with the frame delta; a
 * completion is detected from the save-derived `done` flag, so nothing here
 * writes state or gates advancement. Reduced motion skips the travel and shows
 * the resting/single-frame result.
 */
export function MachineFx({ step, done, colour = null }: {
  step: FactoryStepId
  done: boolean
  colour?: string | null
}) {
  const reducedMotion = useReducedMotion(useGame((store) => store.state.settings.reducedMotion))
  const carrotRef = useRef<Group>(null)
  const sprayRef = useRef<Group>(null)
  const slicesRef = useRef<Group>(null)
  const powderRef = useRef<Group>(null)
  const mixRef = useRef<Group>(null)
  const pourRef = useRef<Group>(null)
  const packRef = useRef<Group>(null)
  // Infinity means "has not started"; a fresh completion resets it to zero.
  const elapsed = useRef(Number.POSITIVE_INFINITY)
  // Explicit null means "not started" for cut; it can never yield NaN/Infinity.
  const cutElapsed = useRef<number | null>(done ? CUT_SECONDS : null)
  const wasDone = useRef(done)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)

    if (step === 'grind') {
      const powder = powderRef.current
      if (!powder) return
      if (done && !wasDone.current) elapsed.current = 0
      wasDone.current = done
      if (!done) {
        powder.visible = false
        return
      }
      elapsed.current = Math.min(elapsed.current + dt, GRIND_SECONDS)
      powder.visible = true
      powder.children.forEach((child, index) => {
        const delay = index * 0.12
        const local = reducedMotion
          ? 1
          : Math.min(Math.max((elapsed.current - delay) / (GRIND_SECONDS - 0.36), 0), 1)
        child.position.y = GRIND_TOP_Y - local * (GRIND_TOP_Y - GRIND_REST_Y)
        child.scale.setScalar(0.5 + local * 0.5)
      })
      return
    }

    if (step === 'mix') {
      const mix = mixRef.current
      if (!mix) return
      mix.visible = colour !== null
      if (colour !== null && !reducedMotion) mix.rotation.y += dt * 2.4
      return
    }

    if (step === 'pour') {
      const mould = pourRef.current
      if (!mould) return
      if (done && !wasDone.current) elapsed.current = 0
      wasDone.current = done
      if (!done) {
        mould.visible = false
        mould.scale.y = 0.02
        return
      }
      // A reloaded done station starts at the full mould; a fresh completion
      // fills it over POUR_SECONDS. This is presentation only, never a gate.
      elapsed.current = Math.min(elapsed.current + dt, POUR_SECONDS)
      const progress = reducedMotion ? 1 : elapsed.current / POUR_SECONDS
      mould.visible = true
      mould.scale.y = Math.max(0.02, progress)
      return
    }

    if (step === 'pack') {
      const lid = packRef.current
      if (!lid) return
      if (done && !wasDone.current) elapsed.current = 0
      wasDone.current = done
      if (!done) {
        lid.rotation.x = PACK_LID_OPEN
        return
      }
      elapsed.current = Math.min(elapsed.current + dt, PACK_SECONDS)
      const progress = reducedMotion ? 1 : elapsed.current / PACK_SECONDS
      lid.rotation.x = (1 - progress) * PACK_LID_OPEN
      return
    }

    if (step !== 'receive' && step !== 'wash' && step !== 'cut') return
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

  if (step === 'grind') {
    return (
      <group>
        <mesh position={[0, 1.66, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.26, 0.3, 10]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.06, 12]} />
          <meshLambertMaterial color={palette.sun} />
        </mesh>
        <mesh position={[0, 1.34, 0]}>
          <boxGeometry args={[0.56, 0.05, 0.36]} />
          <meshLambertMaterial color={palette.cream} />
        </mesh>
        <group ref={powderRef} visible={false}>
          {POWDER_OFFSETS.map((x) => (
            <mesh key={x} position={[x, GRIND_REST_Y, 0]}>
              <sphereGeometry args={[0.04, 6, 6]} />
              <meshLambertMaterial color={palette.carrot} />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  if (step === 'mix') {
    const selectedIndex = FACTORY_COLOURS.findIndex((pot) => pot.value === colour)
    return (
      <group>
        <mesh position={[0, 1.42, -0.15]}>
          <cylinderGeometry args={[0.3, 0.26, 0.18, 16]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
        <group ref={mixRef} visible={false} position={[0, 1.53, -0.15]}>
          <mesh>
            <cylinderGeometry args={[0.26, 0.26, 0.05, 16]} />
            <meshLambertMaterial
              color={colour ?? palette.ink}
              emissive={colour ?? '#000000'}
              emissiveIntensity={0.3}
            />
          </mesh>
          {MIX_BUBBLES.map((angle) => (
            <mesh
              key={angle}
              position={[Math.cos(angle) * 0.16, 0.05, Math.sin(angle) * 0.16]}
            >
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshLambertMaterial color={palette.cream} />
            </mesh>
          ))}
        </group>
        {FACTORY_COLOURS.map((pot, index) => {
          const selected = index === selectedIndex
          return (
            <group key={pot.id} position={[MIX_POT_OFFSETS[index] ?? 0, 1.43, 0.24]}>
              <mesh scale={selected ? 1.15 : 1}>
                <cylinderGeometry args={[0.09, 0.11, 0.18, 10]} />
                <meshLambertMaterial
                  color={pot.value}
                  emissive={selected ? pot.value : '#000000'}
                  emissiveIntensity={selected ? 0.45 : 0}
                />
              </mesh>
            </group>
          )
        })}
      </group>
    )
  }

  if (step === 'pour') {
    return (
      <group>
        <mesh position={[0, 1.36, 0]}>
          <boxGeometry args={[0.66, 0.16, 0.48]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[0.56, 0.04, 0.38]} />
          <meshLambertMaterial color={palette.sun} />
        </mesh>
        <group ref={pourRef} visible={false} position={[0, 1.43, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.5, 0.24, 0.32]} />
            <meshLambertMaterial
              color={palette.carrot}
              emissive={palette.carrot}
              emissiveIntensity={0.25}
            />
          </mesh>
        </group>
      </group>
    )
  }

  if (step === 'pack') {
    return (
      <group>
        <mesh position={[0, 1.36, 0]}>
          <boxGeometry args={[0.64, 0.28, 0.44]} />
          <meshLambertMaterial color={palette.cream} />
        </mesh>
        <mesh position={[0, 1.51, 0]}>
          <boxGeometry args={[0.5, 0.05, 0.32]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
        {[-0.16, 0, 0.16].map((x, index) => (
          <mesh key={x} position={[x, 1.55, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.18, 8]} />
            <meshLambertMaterial
              color={[palette.carrot, palette.leaf, palette.sky][index] ?? palette.sun}
            />
          </mesh>
        ))}
        <group ref={packRef} position={[0, 1.56, -0.24]}>
          <mesh position={[0, 0, 0.24]}>
            <boxGeometry args={[0.68, 0.06, 0.48]} />
            <meshLambertMaterial color={palette.sun} />
          </mesh>
        </group>
      </group>
    )
  }

  return null
}
