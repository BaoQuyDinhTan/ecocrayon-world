import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import type { Group } from 'three'
import { FACTORY_BOUNDS, FACTORY_SPAWN } from '../../game/factory'
import { activeSave } from '../../game/practice'
import { useActiveScene, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import type { PlayerState, SaveState } from '../../game/types'
import { isUnlocked } from '../../game/world'
import { artPalette } from '../../theme'
import { cameraState } from '../camera/cameraState'
import type { Orbit } from '../camera/orbit'
import { getAsset } from '../assets/registry'
import { FACTORY_COLLIDERS } from '../factory/roomColliders'
import { GARDEN_GATE_BAR, VILLAGE_COLLIDERS, WORLD_BOUNDS } from '../worldLayout'
import { cheerSignal } from './cheer'
import type { RewardSnapshot } from './cheer'
import { easeFacing } from './facing'
import { projectMovement, readInput, shouldHandleGameKey } from './input'
import { consumePlayerTeleport, requestInteract, setPlayerPose } from './pose'
import { PLAYER_HEAD_HEIGHT, PlayerModel } from './PlayerModel'
import type { PlayerPartRefs } from './PlayerModel'
import { stepPlayer } from './stepPlayer'

// The avatar is code-generated from `generated.player` (rounded body, head,
// cheeks, preset caps, jointed limbs); preset colours mirror the HUD badge.
getAsset('generated.player')

const INTERACT_CODES = new Set(['KeyE'])
const WALK_SPEED = 3.2
const BOB_GAIN = 8 // how quickly the swing amplitude eases in/out
const STEP_RATE = 4.6 // limb cycle base, rad/s, scaled up with speed
const CHEER_DURATION = 0.9 // one short hop and arm raise, seconds
const CHEER_LIFT = 0.15
const ARM_RAISE = 2.55

/** The reward fields the avatar reacts to; save shape stays untouched. */
function rewardSnapshot(save: SaveState): RewardSnapshot {
  return { stars: save.rewards.stars, badges: save.rewards.badges }
}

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
 * this component eases the displayed heading and animates the model's joints
 * through refs, never React state.
 */
export function Player({ reducedMotion, orbitRef, keysRef }: {
  reducedMotion: boolean
  orbitRef: RefObject<Orbit>
  keysRef: RefObject<Set<string>>
}) {
  const groupRef = useRef<Group>(null)
  const bodyRef = useRef<Group>(null)
  const upperRef = useRef<Group>(null)
  const headRef = useRef<Group>(null)
  const armLeftRef = useRef<Group>(null)
  const armRightRef = useRef<Group>(null)
  const elbowLeftRef = useRef<Group>(null)
  const elbowRightRef = useRef<Group>(null)
  const legLeftRef = useRef<Group>(null)
  const legRightRef = useRef<Group>(null)
  const kneeLeftRef = useRef<Group>(null)
  const kneeRightRef = useRef<Group>(null)
  const stateRef = useRef<PlayerState>(initialPlayerState())
  const displayedYawRef = useRef(stateRef.current.yaw)
  const swingRef = useRef({ phase: 0, amplitude: 0 })
  const clockRef = useRef(0)
  // A reward gain starts a one-shot timer; the frame loop owns its motion.
  const rewardsRef = useRef<RewardSnapshot>(rewardSnapshot(activeSave(useSession.getState(), useGame.getState().state)))
  const cheerRemainingRef = useRef(0)
  const reducedMotionRef = useRef(reducedMotion)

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
  const parts = useMemo<PlayerPartRefs>(() => ({
    body: bodyRef,
    upper: upperRef,
    head: headRef,
    armLeft: armLeftRef,
    armRight: armRightRef,
    elbowLeft: elbowLeftRef,
    elbowRight: elbowRightRef,
    legLeft: legLeftRef,
    legRight: legRightRef,
    kneeLeft: kneeLeftRef,
    kneeRight: kneeRightRef,
  }), [])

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
    cheerRemainingRef.current = 0
    groupRef.current?.position.set(position.x, position.y, position.z)
    setPlayerPose({ x: position.x, z: position.z, yaw })
  }, [activeScene])

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
    if (reducedMotion) cheerRemainingRef.current = 0
  }, [reducedMotion])

  // Watch the active save (durable or practice clone) for a star/badge gain.
  // The snapshot starts from the mounted save, so the first frame is quiet;
  // resets and decreases also stay quiet. No subscription work per frame.
  useEffect(() => {
    const sample = () => {
      const next = rewardSnapshot(activeSave(useSession.getState(), useGame.getState().state))
      const previous = rewardsRef.current
      rewardsRef.current = next
      if (!reducedMotionRef.current && cheerSignal(previous, next)) {
        cheerRemainingRef.current = CHEER_DURATION
      }
    }
    const unsubscribeGame = useGame.subscribe(sample)
    const unsubscribeSession = useSession.subscribe(sample)
    return () => {
      unsubscribeGame()
      unsubscribeSession()
    }
  }, [])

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

    // Existing limb cycle, eased in with speed and disabled for reduced motion.
    const speed = Math.hypot(next.velocity.x, next.velocity.z)
    const swing = swingRef.current
    const targetAmplitude = reducedMotion || speed < 0.05 ? 0 : Math.min(1, speed / WALK_SPEED) * 0.7
    swing.amplitude += (targetAmplitude - swing.amplitude) * Math.min(1, dt * BOB_GAIN)
    swing.phase += dt * (STEP_RATE + speed * 1.4)
    const angle = Math.sin(swing.phase) * swing.amplitude
    const stride = swing.amplitude / 0.7

    // One-shot cheer: a small hop plus raised arms, then back to rest.
    clockRef.current += dt
    let cheer = 0
    if (!reducedMotion && cheerRemainingRef.current > 0) {
      cheerRemainingRef.current = Math.max(0, cheerRemainingRef.current - dt)
      const elapsed = 1 - cheerRemainingRef.current / CHEER_DURATION
      cheer = Math.sin(Math.PI * Math.min(1, elapsed))
    }

    const idle = reducedMotion ? 0 : Math.sin(clockRef.current * 1.7) * 0.006
    const walkLift = reducedMotion ? 0 : Math.abs(Math.sin(swing.phase)) * 0.018 * stride
    const body = bodyRef.current
    if (body) body.position.y = walkLift + cheer * CHEER_LIFT
    const upper = upperRef.current
    if (upper) upper.position.y = idle * (1 - cheer)
    const head = headRef.current
    if (head) {
      head.position.y = PLAYER_HEAD_HEIGHT + idle * 1.4 + cheer * 0.02
      head.rotation.x = -cheer * 0.12
      head.rotation.z = idle * 0.5
    }

    const armSwing = angle * (1 - cheer)
    if (armLeftRef.current) {
      armLeftRef.current.rotation.x = armSwing - cheer * 0.25
      armLeftRef.current.rotation.z = -cheer * ARM_RAISE
    }
    if (armRightRef.current) {
      armRightRef.current.rotation.x = -armSwing - cheer * 0.25
      armRightRef.current.rotation.z = cheer * ARM_RAISE
    }
    if (elbowLeftRef.current) {
      elbowLeftRef.current.rotation.x = -0.1 - Math.max(0, angle) * 0.4 * (1 - cheer)
    }
    if (elbowRightRef.current) {
      elbowRightRef.current.rotation.x = -0.1 - Math.max(0, -angle) * 0.4 * (1 - cheer)
    }

    const legLeft = -angle * 0.85 * (1 - cheer)
    const legRight = angle * 0.85 * (1 - cheer)
    if (legLeftRef.current) legLeftRef.current.rotation.x = legLeft
    if (legRightRef.current) legRightRef.current.rotation.x = legRight
    if (kneeLeftRef.current) {
      kneeLeftRef.current.rotation.x = Math.max(0, legLeft) * 0.6 + cheer * 0.2
    }
    if (kneeRightRef.current) {
      kneeRightRef.current.rotation.x = Math.max(0, legRight) * 0.6 + cheer * 0.2
    }

    setPlayerPose({ x: next.position.x, z: next.position.z, yaw: displayedYaw })
  })

  return (
    <group
      ref={groupRef}
      position={[stateRef.current.position.x, stateRef.current.position.y, stateRef.current.position.z]}
    >
      {/* A soft contact decal grounds the avatar without a second shadow pass. */}
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
        <circleGeometry args={[0.46, 18]} />
        <meshBasicMaterial color={artPalette.ink} transparent opacity={0.2} depthWrite={false} />
      </mesh>
      <PlayerModel preset={preset} parts={parts} />
    </group>
  )
}
