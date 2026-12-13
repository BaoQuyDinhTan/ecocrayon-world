import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import type { Group } from 'three'
import { FACTORY_BOUNDS, FACTORY_SPAWN } from '../../game/factory'
import { activeSave } from '../../game/practice'
import { useActiveScene, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { isUnlocked } from '../../game/world'
import { palette } from '../../theme'
import type { PlayerState } from '../../game/types'
import { cameraState } from '../camera/cameraState'
import type { Orbit } from '../camera/orbit'
import { getAsset } from '../assets/registry'
import { FACTORY_COLLIDERS } from '../factory/roomColliders'
import { GARDEN_GATE_BAR, VILLAGE_COLLIDERS, WORLD_BOUNDS } from '../worldLayout'
import { easeFacing } from './facing'
import { projectMovement, readInput, shouldHandleGameKey } from './input'
import { consumePlayerTeleport, requestInteract, setPlayerPose } from './pose'
import { stepPlayer } from './stepPlayer'

// The avatar is code-generated from `generated.player` (parts: body, head,
// cap, limbs; animation: limb bob); preset colours mirror the HUD badge.
getAsset('generated.player')

const INTERACT_CODES = new Set(['KeyE'])
const WALK_SPEED = 3.2
const BOB_GAIN = 8 // how quickly the swing amplitude eases in/out
const STEP_RATE = 4.6 // limb cycle base, rad/s, scaled up with speed

const PRESET_COLORS = [palette.leaf, palette.sky, palette.sun] as const

/** Boot from the active save's current scene, not a hard-coded village spawn. */
function initialPlayerState(): PlayerState {
  const session = useSession.getState()
  const save = activeSave(session, useGame.getState().state)
  const position = save.world.positions[save.world.sceneId]
  return {
    position: { x: position.x, y: position.y, z: position.z },
    velocity: { x: 0, z: 0 },
    // yaw 0 faces +Z; factory entry/boot faces into the room at π.
    yaw: save.world.sceneId === 'factory' ? FACTORY_SPAWN.yaw : 0,
  }
}

/**
 * The player avatar. Owns the authoritative `PlayerState` in a ref and steps
 * it once per frame. The pure `stepPlayer` owns physics and target heading;
 * this component eases the displayed heading without touching React state.
 */
export function Player({ reducedMotion, orbitRef, keysRef }: {
  reducedMotion: boolean
  orbitRef: RefObject<Orbit>
  keysRef: RefObject<Set<string>>
}) {
  const groupRef = useRef<Group>(null)
  const armLeftRef = useRef<Group>(null)
  const armRightRef = useRef<Group>(null)
  const legLeftRef = useRef<Group>(null)
  const legRightRef = useRef<Group>(null)
  const stateRef = useRef<PlayerState>(initialPlayerState())
  const displayedYawRef = useRef(stateRef.current.yaw)
  const swingRef = useRef({ phase: 0, amplitude: 0 })

  const activeScene = useActiveScene()
  const lastSceneRef = useRef(activeScene)
  const preset = useGame((store) => store.state.player.preset)
  const gardenUnlocked = useGame((store) => isUnlocked(store.state, 'garden'))
  // The closed garden gate is a physical barrier only while the garden is
  // locked; unlocking adds no write and removes the collider on the next render.
  const colliders = useMemo(
    () => activeScene === 'factory'
      ? FACTORY_COLLIDERS
      : gardenUnlocked ? VILLAGE_COLLIDERS : [...VILLAGE_COLLIDERS, GARDEN_GATE_BAR],
    [activeScene, gardenUnlocked],
  )
  const bounds = activeScene === 'factory' ? FACTORY_BOUNDS : WORLD_BOUNDS

  // Follow active-scene changes (quest door, practice clone, reload) onto the
  // destination's saved ground pose. A queued teleport wins because practice
  // exit restores a captured pose that is not written to the durable save.
  useEffect(() => {
    if (lastSceneRef.current === activeScene) return
    lastSceneRef.current = activeScene

    const teleport = consumePlayerTeleport()
    const session = useSession.getState()
    const save = activeSave(session, useGame.getState().state)
    const saved = save.world.positions[save.world.sceneId]
    const position = teleport === null
      ? saved
      : { x: teleport.x, y: saved.y, z: teleport.z }
    const yaw = teleport?.yaw ?? (save.world.sceneId === 'factory' ? FACTORY_SPAWN.yaw : stateRef.current.yaw)

    stateRef.current = { position: { ...position }, velocity: { x: 0, z: 0 }, yaw }
    displayedYawRef.current = yaw
    swingRef.current.amplitude = 0
    groupRef.current?.position.set(position.x, position.y, position.z)
    setPlayerPose({ x: position.x, z: position.z, yaw })
  }, [activeScene])

  useEffect(() => {
    const keys = keysRef.current

    const onKeyDown = (event: KeyboardEvent) => {
      // Movement keys are ignored while a panel is open or focus sits in a
      // text field; `getState()` keeps this fresh without re-rendering.
      const session = useSession.getState()
      // Auto-repeat must not reactivate keys cleared during a panel transition.
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
      if (!shouldHandleGameKey(event.target, session.panel !== null || session.frameloop === 'never')) return
      if (INTERACT_CODES.has(event.code)) {
        requestInteract()
        return
      }
      keys.add(event.code)
    }
    // Keyup always releases (fail open) so a key held across a panel toggle
    // can never leave the player walking on its own afterwards.
    const onKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.code)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      keys.clear()
    }
  }, [keysRef])

  useFrame((_, dt) => {
    // A practice exit queues a one-shot ground teleport; consume it before the
    // step so the authoritative position and the shared snapshot agree.
    const teleport = consumePlayerTeleport()
    const start = teleport === null
      ? stateRef.current
      : {
          ...stateRef.current,
          position: { ...stateRef.current.position, x: teleport.x, z: teleport.z },
          velocity: { x: 0, z: 0 },
          ...(teleport.yaw === undefined ? {} : { yaw: teleport.yaw }),
        }
    const next = stepPlayer(
      start,
      projectMovement(readInput(keysRef.current), orbitRef.current.yaw),
      dt,
      colliders,
      bounds,
    )
    stateRef.current = next
    const displayedYaw = easeFacing(displayedYawRef.current, next.yaw, dt, reducedMotion)
    displayedYawRef.current = displayedYaw

    const group = groupRef.current
    if (group) {
      group.visible = !cameraState.hidePlayer
      group.position.set(next.position.x, next.position.y, next.position.z)
      group.rotation.y = displayedYaw
    }

    // Simple limb bob, eased in with speed and disabled for reduced motion.
    const speed = Math.hypot(next.velocity.x, next.velocity.z)
    const swing = swingRef.current
    const targetAmplitude = reducedMotion || speed < 0.05 ? 0 : Math.min(1, speed / WALK_SPEED) * 0.7
    swing.amplitude += (targetAmplitude - swing.amplitude) * Math.min(1, dt * BOB_GAIN)
    swing.phase += dt * (STEP_RATE + speed * 1.4)
    const angle = Math.sin(swing.phase) * swing.amplitude
    if (armLeftRef.current) armLeftRef.current.rotation.x = angle
    if (armRightRef.current) armRightRef.current.rotation.x = -angle
    if (legLeftRef.current) legLeftRef.current.rotation.x = -angle * 0.8
    if (legRightRef.current) legRightRef.current.rotation.x = angle * 0.8

    setPlayerPose({ x: next.position.x, z: next.position.z, yaw: displayedYaw })
  })

  const color = PRESET_COLORS[preset]
  const skin = palette.cream
  const ink = palette.ink

  return (
    <group
      ref={groupRef}
      position={[stateRef.current.position.x, stateRef.current.position.y, stateRef.current.position.z]}
    >
      {/* legs pivot at the hip so the bob swings them like pendulums */}
      <group ref={legLeftRef} position={[-0.16, 0.5, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[0.22, 0.5, 0.22]} />
          <meshLambertMaterial color={ink} />
        </mesh>
      </group>
      <group ref={legRightRef} position={[0.16, 0.5, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[0.22, 0.5, 0.22]} />
          <meshLambertMaterial color={ink} />
        </mesh>
      </group>
      {/* body in the preset colour, like the avatar badge */}
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.62, 0.56, 0.4]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <group ref={armLeftRef} position={[-0.4, 0.98, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.16, 0.44, 0.16]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
      <group ref={armRightRef} position={[0.4, 0.98, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.16, 0.44, 0.16]} />
          <meshLambertMaterial color={color} />
        </mesh>
      </group>
      {/* head, cap and a small ink brim facing +Z (the yaw-0 heading) */}
      <mesh position={[0, 1.24, 0]}>
        <boxGeometry args={[0.4, 0.36, 0.36]} />
        <meshLambertMaterial color={skin} />
      </mesh>
      <mesh position={[0, 1.46, 0]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[0.24, 12, 8]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.38, 0.2]}>
        <boxGeometry args={[0.34, 0.05, 0.18]} />
        <meshLambertMaterial color={ink} />
      </mesh>
      <mesh position={[-0.09, 1.26, 0.19]}>
        <sphereGeometry args={[0.032, 6, 6]} />
        <meshLambertMaterial color={ink} />
      </mesh>
      <mesh position={[0.09, 1.26, 0.19]}>
        <sphereGeometry args={[0.032, 6, 6]} />
        <meshLambertMaterial color={ink} />
      </mesh>
    </group>
  )
}
