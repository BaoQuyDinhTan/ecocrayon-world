import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { FACTORY_COLOURS } from '../../game/data/factoryProcess'
import type { FactoryStepId } from '../../game/types'
import { useGame } from '../../game/store'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { artPalette } from '../../theme'

/** One-shot timings for the wired stations. */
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

function Metal({ color = artPalette.metal }: { color?: string }) {
  return <meshStandardMaterial color={color} roughness={0.65} metalness={0.2} />
}

/**
 * Authored machine effects for the eight stations. All motion mutates refs
 * inside `useFrame` with the frame delta; a completion is detected from the
 * save-derived `done` flag, so nothing here writes state or gates advancement.
 * Reduced motion skips travel and shows the resting/single-frame result.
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
      elapsed.current = Math.min(elapsed.current + dt, POUR_SECONDS)
      const progress = reducedMotion ? 1 : elapsed.current / POUR_SECONDS
      mould.visible = true
      mould.scale.y = Math.max(0.02, progress)
      return
    }

    if (step === 'dry') {
    return (
      <group>
        <mesh position={[0, 1.35, -0.22]}>
          <boxGeometry args={[0.88, 0.08, 0.42]} />
          <meshStandardMaterial color={artPalette.timber} roughness={0.9} metalness={0} />
        </mesh>
        {[1.05, 1.48, 1.9].map((y, index) => (
          <group key={y}>
            <mesh position={[0, y, 0.02]}>
              <boxGeometry args={[0.74, 0.06, 0.34]} />
              <meshStandardMaterial color={index % 2 === 0 ? artPalette.timberLight : artPalette.timber} roughness={0.9} metalness={0} />
            </mesh>
            {[-0.3, -0.1, 0.1, 0.3].map((x) => (
              <mesh key={x} position={[x, y + 0.035, 0.12]}>
                <sphereGeometry args={[0.035, 6, 5]} />
                <meshStandardMaterial color={artPalette.carrot} roughness={0.9} metalness={0} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[-0.35, 1.45, -0.24]}>
          <boxGeometry args={[0.06, 1.2, 0.06]} />
          <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0.35, 1.45, -0.24]}>
          <boxGeometry args={[0.06, 1.2, 0.06]} />
          <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0.32, 1.12, 0.3]}>
          <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
          <meshStandardMaterial color={artPalette.metal} roughness={0.7} metalness={0.2} />
        </mesh>
      </group>
    )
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
        <mesh position={[0, 1.22, -0.28]}>
          <boxGeometry args={[0.7, 0.5, 0.5]} />
          <meshStandardMaterial color={artPalette.metal} roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.44, -0.28]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.3, 0.35, 9]} />
          <meshStandardMaterial color={artPalette.metalLight} roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.08, 0.08]}>
          <boxGeometry args={[0.66, 0.08, 0.52]} />
          <meshStandardMaterial color={artPalette.timberLight} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 1.02, 0.08]}>
          <boxGeometry args={[0.54, 0.04, 0.4]} />
          <meshStandardMaterial color={artPalette.sun} roughness={0.8} metalness={0} />
        </mesh>
        <group ref={carrotRef} visible={false} position={[0, CARROT_REST_Y, 0.08]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.11, 0.38, 9]} />
            <meshStandardMaterial color={artPalette.carrot} roughness={0.8} metalness={0} />
          </mesh>
          {[-0.08, 0, 0.08].map((y) => (
            <mesh key={y} position={[0.21, y, 0]} rotation={[0, 0, Math.PI / 2]}>
              <sphereGeometry args={[0.05, 6, 5]} />
              <meshStandardMaterial color={artPalette.leaf} roughness={0.9} metalness={0} />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  if (step === 'wash') {
    return (
      <group>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[1.12, 0.22, 0.62]} />
          <meshStandardMaterial color={artPalette.metalLight} roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.23, 0]}>
          <boxGeometry args={[0.94, 0.04, 0.48]} />
          <meshStandardMaterial color={artPalette.water} roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[-0.42, 1.45, -0.2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.52, 8]} />
          <Metal />
        </mesh>
        <mesh position={[-0.2, 1.7, -0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.48, 8]} />
          <Metal />
        </mesh>
        <group ref={sprayRef} visible={false} position={[0, 1.58, 0.05]}>
          <mesh>
            <sphereGeometry args={[0.17, 8, 6]} />
            <meshStandardMaterial color={artPalette.water} transparent opacity={0.55} roughness={0.2} metalness={0} />
          </mesh>
          {[
            [-0.18, -0.16, 0.04], [0.16, -0.2, -0.03], [-0.06, -0.25, 0.12], [0.1, -0.12, 0.14],
          ].map(([x, y, z], index) => (
            <mesh key={index} position={[x ?? 0, y ?? 0, z ?? 0]}>
              <sphereGeometry args={[0.035, 6, 5]} />
              <meshStandardMaterial color={artPalette.waterDeep} transparent opacity={0.75} roughness={0.2} />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  if (step === 'cut') {
    return (
      <group>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[1.12, 0.16, 0.62]} />
          <meshStandardMaterial color={artPalette.timberLight} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0.34, 1.3, -0.08]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.06, 0.5, 0.18]} />
          <Metal />
        </mesh>
        <group ref={slicesRef} visible={false} position={[0, 1.4, 0]}>
          {CUT_SLICES.map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[0.2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.055, 10]} />
              <meshStandardMaterial color={artPalette.carrot} roughness={0.8} metalness={0} />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  if (step === 'grind') {
    return (
      <group>
        <mesh position={[0, 1.45, -0.2]}>
          <boxGeometry args={[0.62, 0.44, 0.48]} />
          <meshStandardMaterial color={artPalette.metal} roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.72, -0.2]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.28, 0.3, 10]} />
          <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
        </mesh>
        <mesh position={[0, 1.2, 0.06]}>
          <boxGeometry args={[0.62, 0.08, 0.48]} />
          <meshStandardMaterial color={artPalette.cream} roughness={0.95} metalness={0} />
        </mesh>
        <mesh position={[0.36, 1.48, 0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.34, 8]} />
          <meshStandardMaterial color={artPalette.sun} roughness={0.7} metalness={0} />
        </mesh>
        <group ref={powderRef} visible={false}>
          {POWDER_OFFSETS.map((x) => (
            <mesh key={x} position={[x, GRIND_REST_Y, 0.06]}>
              <sphereGeometry args={[0.045, 6, 6]} />
              <meshStandardMaterial color={artPalette.carrot} roughness={0.9} metalness={0} />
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
        <mesh position={[0, 1.38, -0.18]}>
          <cylinderGeometry args={[0.32, 0.27, 0.34, 16]} />
          <meshStandardMaterial color={artPalette.metal} roughness={0.65} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.57, -0.18]}>
          <cylinderGeometry args={[0.3, 0.3, 0.06, 16]} />
          <meshStandardMaterial color={artPalette.ink} roughness={0.8} metalness={0} />
        </mesh>
        <group ref={mixRef} visible={false} position={[0, 1.62, -0.18]}>
          <mesh>
            <cylinderGeometry args={[0.26, 0.26, 0.06, 16]} />
            <meshStandardMaterial
              color={colour ?? artPalette.ink}
              emissive={colour ?? '#000000'}
              emissiveIntensity={0.28}
              roughness={0.5}
              metalness={0}
            />
          </mesh>
          {MIX_BUBBLES.map((angle) => (
            <mesh key={angle} position={[Math.cos(angle) * 0.15, 0.06, Math.sin(angle) * 0.15]}>
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshStandardMaterial color={artPalette.cream} roughness={0.8} metalness={0} />
            </mesh>
          ))}
        </group>
        {FACTORY_COLOURS.map((pot, index) => {
          const selected = index === selectedIndex
          return (
            <group key={pot.id} position={[MIX_POT_OFFSETS[index] ?? 0, 1.18, 0.32]}>
              <mesh scale={selected ? 1.16 : 1}>
                <cylinderGeometry args={[0.1, 0.12, 0.22, 10]} />
                <meshStandardMaterial
                  color={pot.value}
                  emissive={selected ? pot.value : '#000000'}
                  emissiveIntensity={selected ? 0.4 : 0}
                  roughness={0.75}
                  metalness={0}
                />
              </mesh>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.08, 0.1, 0.06, 10]} />
                <meshStandardMaterial color={artPalette.ink} roughness={0.8} metalness={0} />
              </mesh>
            </group>
          )
        })}
        <mesh position={[0.45, 1.42, 0.12]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.025, 0.025, 0.5, 6]} />
          <meshStandardMaterial color={artPalette.timberDark} roughness={0.9} metalness={0} />
        </mesh>
      </group>
    )
  }

  if (step === 'pour') {
    return (
      <group>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.98, 0.18, 0.68]} />
          <meshStandardMaterial color={artPalette.metal} roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.23, 0]}>
          <boxGeometry args={[0.84, 0.06, 0.54]} />
          <meshStandardMaterial color={artPalette.sun} roughness={0.8} metalness={0} />
        </mesh>
        <group ref={pourRef} visible={false} position={[0, 1.24, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.78, 0.24, 0.48]} />
            <meshStandardMaterial
              color={artPalette.carrot}
              emissive={artPalette.carrot}
              emissiveIntensity={0.18}
              roughness={0.6}
              metalness={0}
            />
          </mesh>
        </group>
        <mesh position={[0.38, 1.52, -0.18]} rotation={[0, 0, -0.45]}>
          <cylinderGeometry args={[0.2, 0.16, 0.38, 12]} />
          <meshStandardMaterial color={artPalette.metalLight} roughness={0.65} metalness={0.2} />
        </mesh>
      </group>
    )
  }

  if (step === 'pack') {
    return (
      <group>
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[0.96, 0.36, 0.64]} />
          <meshStandardMaterial color={artPalette.cream} roughness={0.95} metalness={0} />
        </mesh>
        <mesh position={[0, 1.03, 0.33]}>
          <boxGeometry args={[0.8, 0.24, 0.04]} />
          <meshStandardMaterial color={artPalette.timberLight} roughness={0.9} metalness={0} />
        </mesh>
        {[-0.26, 0, 0.26].map((x, index) => (
          <mesh key={x} position={[x, 1.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.24, 8]} />
            <meshStandardMaterial
              color={[artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index]}
              roughness={0.75}
              metalness={0}
            />
          </mesh>
        ))}
        <group ref={packRef} position={[0, 1.32, -0.3]}>
          <mesh position={[0, 0, 0.3]}>
            <boxGeometry args={[1.0, 0.08, 0.68]} />
            <meshStandardMaterial color={artPalette.sun} roughness={0.85} metalness={0} />
          </mesh>
        </group>
      </group>
    )
  }

  return null
}
