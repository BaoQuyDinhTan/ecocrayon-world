import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Raycaster, Vector3 } from 'three'
import type { Group, Intersection } from 'three'
import type { Rectangle } from '../worldLayout'
import {
  GARDEN_FENCE,
  GARDEN_GATE_PILLARS,
  HERO_FOOTPRINTS,
} from '../worldLayout'
import { useGame } from '../../game/store'
import { useSession } from '../../game/session'
import { shouldHandleGameKey } from '../player/input'
import { getPlayerPose } from '../player/pose'
import { clampCameraHeight } from './clampCamera'
import { stepCameraDistance } from './distanceStep'
import { cameraState } from './cameraState'

const PIVOT_HEIGHT = 1.4
const DEFAULT_DISTANCE = 3.5
const MIN_DISTANCE = 1.2
const MAX_DISTANCE = 6
const ZOOM_STEP = 0.5
const WHEEL_STEP = 0.5

const INITIAL_PITCH = 0.22
const MIN_PITCH = (-10 * Math.PI) / 180
const MAX_PITCH = (55 * Math.PI) / 180
const PITCH_SENSITIVITY = 0.005
const YAW_SENSITIVITY = 0.005
const YAW_DAMP_TAU = 0.18

const MAX_FRAME_DT = 0.05
const AUTO_ALIGN_AFTER = 0.5
const MANUAL_HOLD = 2
const MOVED_EPSILON = 0.001
const VIGNETTE_FADE = 0.15
const VIGNETTE_GRADIENT =
  'radial-gradient(ellipse at center, rgba(20, 26, 20, 0) 42%, rgba(20, 26, 20, 0.72) 100%)'

export const CAMERA_FOV = 48
export const CAMERA_NEAR = 0.1

// Player SPAWN is (0, 0) with yaw 0 (+Z); the camera starts behind it, at
// negative z, and looks south over the plaza toward the factory and studio.
const INITIAL_ORBIT_YAW = Math.PI
const INITIAL_COS_PITCH = Math.cos(INITIAL_PITCH)
export const INITIAL_CAMERA_POSITION: [number, number, number] = [
  Math.sin(INITIAL_ORBIT_YAW) * INITIAL_COS_PITCH * DEFAULT_DISTANCE,
  PIVOT_HEIGHT + Math.sin(INITIAL_PITCH) * DEFAULT_DISTANCE,
  Math.cos(INITIAL_ORBIT_YAW) * INITIAL_COS_PITCH * DEFAULT_DISTANCE,
]
export const INITIAL_CAMERA_TARGET: [number, number, number] = [0, PIVOT_HEIGHT, 0]

interface CameraBlocker {
  rect: Rectangle
  height: number
}

// Only solid geometry the arm may not pass through. Foliage, the player, the
// ground and the soft world fence are deliberately absent.
const CAMERA_BLOCKERS: CameraBlocker[] = [
  { rect: HERO_FOOTPRINTS.school, height: 6.9 },
  { rect: HERO_FOOTPRINTS.factory, height: 6.9 },
  { rect: HERO_FOOTPRINTS.studio, height: 5.2 },
  { rect: HERO_FOOTPRINTS.gallery, height: 3.4 },
  ...GARDEN_FENCE.map((rect) => ({ rect, height: 0.7 })),
  ...GARDEN_GATE_PILLARS.map((rect) => ({ rect, height: 2.9 })),
]

function clampDistance(distance: number): number {
  return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, distance))
}

function clampPitch(pitch: number): number {
  return Math.min(MAX_PITCH, Math.max(MIN_PITCH, pitch))
}

function clampDt(dt: number): number {
  if (!Number.isFinite(dt) || dt <= 0) return 0
  return Math.min(dt, MAX_FRAME_DT)
}

/**
 * Third-person spring arm with the spec §6 obstruction ladder. One raycast per
 * frame from the head-height pivot toward the desired camera point; the
 * rendered arm is damped once toward the ladder target, and the only hard cap
 * is the actual raycast hit, so the camera can never enter geometry. Manual
 * drag orbits, the wheel and `-`/`=` zoom, and auto-align trails movement after
 * 0.5 s.
 */
export function CameraRig() {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const reducedMotion = useGame((store) => store.state.settings.reducedMotion)

  const blockersRef = useRef<Group>(null)
  const raycaster = useMemo(() => new Raycaster(), [])
  const intersectionsRef = useRef<Intersection[]>([])
  const pivot = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const lookTarget = useMemo(() => new Vector3(), [])

  const desiredRef = useRef(DEFAULT_DISTANCE)
  const distanceRef = useRef(DEFAULT_DISTANCE)
  const orbitYawRef = useRef(INITIAL_ORBIT_YAW)
  const pitchRef = useRef(INITIAL_PITCH)
  const movedTimeRef = useRef(0)
  const manualHoldRef = useRef(0)
  const lastPlayerRef = useRef({ x: Number.NaN, z: Number.NaN })
  const draggingRef = useRef(false)
  const pointerIdRef = useRef<number | null>(null)
  const lastPointerRef = useRef({ x: 0, y: 0 })
  const vignetteRef = useRef<HTMLDivElement | null>(null)
  const vignetteOpacityRef = useRef(0)

  useLayoutEffect(() => {
    // Static invisible boxes: their world matrices are needed before the first
    // raycast, which runs before the renderer's next matrix pass.
    blockersRef.current?.updateMatrixWorld(true)
  }, [])

  useEffect(() => {
    const canvas = gl.domElement
    const isFrozen = () => {
      const session = useSession.getState()
      return session.panel !== null || session.frameloop === 'never'
    }

    const onWheel = (event: WheelEvent) => {
      // Ctrl/Cmd/Alt+wheel belongs to the browser (page or pinch zoom).
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isFrozen()) return
      event.preventDefault()
      desiredRef.current = clampDistance(desiredRef.current + Math.sign(event.deltaY) * WHEEL_STEP)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (isFrozen()) return
      if (event.pointerType === 'mouse' && event.button !== 0) return
      draggingRef.current = true
      pointerIdRef.current = event.pointerId
      lastPointerRef.current.x = event.clientX
      lastPointerRef.current.y = event.clientY
      canvas.setPointerCapture(event.pointerId)
      manualHoldRef.current = MANUAL_HOLD
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!draggingRef.current || event.pointerId !== pointerIdRef.current) return
      const dx = event.clientX - lastPointerRef.current.x
      const dy = event.clientY - lastPointerRef.current.y
      lastPointerRef.current.x = event.clientX
      lastPointerRef.current.y = event.clientY
      orbitYawRef.current -= dx * YAW_SENSITIVITY
      pitchRef.current = clampPitch(pitchRef.current + dy * PITCH_SENSITIVITY)
      manualHoldRef.current = MANUAL_HOLD
    }

    const endDrag = (event: PointerEvent) => {
      if (event.pointerId !== pointerIdRef.current) return
      cancelDrag()
    }
    function cancelDrag() {
      const pointerId = pointerIdRef.current
      draggingRef.current = false
      pointerIdRef.current = null
      if (pointerId !== null && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId)
    }
    const unsubscribe = useSession.subscribe(() => {
      if (isFrozen()) cancelDrag()
    })

    canvas.addEventListener('wheel', onWheel, { passive: false })
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', endDrag)
    canvas.addEventListener('pointercancel', endDrag)

    return () => {
      unsubscribe()
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', endDrag)
      canvas.removeEventListener('pointercancel', endDrag)
      cancelDrag()
    }
  }, [gl])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const session = useSession.getState()
      if (!shouldHandleGameKey(event.target, session.panel !== null || session.frameloop === 'never')) return
      switch (event.code) {
        case 'Minus':
        case 'NumpadSubtract':
          desiredRef.current = clampDistance(desiredRef.current + ZOOM_STEP)
          break
        case 'Equal':
        case 'NumpadAdd':
          desiredRef.current = clampDistance(desiredRef.current - ZOOM_STEP)
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const canvas = gl.domElement
    const overlay = document.createElement('div')
    overlay.setAttribute('aria-hidden', 'true')
    Object.assign(overlay.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      opacity: '0',
      background: VIGNETTE_GRADIENT,
      zIndex: '1',
    })
    const host = canvas.parentElement ?? canvas
    host.appendChild(overlay)
    vignetteRef.current = overlay

    return () => {
      overlay.remove()
      if (vignetteRef.current === overlay) vignetteRef.current = null
    }
  }, [gl])

  useEffect(() => () => {
    cameraState.hidePlayer = false
    cameraState.mode = 'third'
  }, [])

  useFrame((_, delta) => {
    const dt = clampDt(delta)
    const pose = getPlayerPose()

    // Auto-align uses continuous player displacement, not velocity, so it also
    // works with the player's own collision slide.
    const lastPlayer = lastPlayerRef.current
    if (Number.isFinite(lastPlayer.x) && Number.isFinite(lastPlayer.z)) {
      const moved = Math.hypot(pose.x - lastPlayer.x, pose.z - lastPlayer.z)
      movedTimeRef.current = moved > MOVED_EPSILON ? movedTimeRef.current + dt : 0
    } else {
      movedTimeRef.current = 0
    }
    lastPlayer.x = pose.x
    lastPlayer.z = pose.z
    manualHoldRef.current = Math.max(0, manualHoldRef.current - dt)

    if (
      movedTimeRef.current >= AUTO_ALIGN_AFTER &&
      manualHoldRef.current === 0 &&
      !draggingRef.current
    ) {
      const targetYaw = pose.yaw + Math.PI
      const turn = Math.atan2(
        Math.sin(targetYaw - orbitYawRef.current),
        Math.cos(targetYaw - orbitYawRef.current),
      )
      orbitYawRef.current += turn * (1 - Math.exp(-dt / YAW_DAMP_TAU))
    }

    const pitch = pitchRef.current
    const cosPitch = Math.cos(pitch)
    direction.set(
      Math.sin(orbitYawRef.current) * cosPitch,
      Math.sin(pitch),
      Math.cos(orbitYawRef.current) * cosPitch,
    )
    pivot.set(pose.x, PIVOT_HEIGHT, pose.z)

    // Exactly one raycast per frame against the invisible blocker meshes.
    intersectionsRef.current.length = 0
    let hit = Infinity
    if (blockersRef.current) {
      raycaster.set(pivot, direction)
      raycaster.intersectObjects(blockersRef.current.children, false, intersectionsRef.current)
      const nearest = intersectionsRef.current[0]
      if (nearest) hit = nearest.distance
    }

    const distanceStep = stepCameraDistance(
      distanceRef.current,
      desiredRef.current,
      hit,
      dt,
      reducedMotion,
    )
    distanceRef.current = distanceStep.distance
    cameraState.hidePlayer = distanceStep.ladder.hidePlayer
    cameraState.mode = distanceStep.ladder.mode

    const distance = distanceStep.distance
    camera.position.set(
      pivot.x + direction.x * distance,
      pivot.y + direction.y * distance,
      pivot.z + direction.z * distance,
    )
    camera.position.y = clampCameraHeight(camera.position.y)

    if (distance > 0.0001) {
      camera.lookAt(pivot)
    } else {
      // At the pivot there is no vector to look at; keep the same heading by
      // looking one unit along the view direction instead.
      lookTarget.set(pivot.x - direction.x, pivot.y - direction.y, pivot.z - direction.z)
      camera.lookAt(lookTarget)
    }

    const targetOpacity = distanceStep.ladder.mode === 'first' ? 1 : 0
    const opacity = vignetteOpacityRef.current
    if (opacity !== targetOpacity) {
      const step = dt / VIGNETTE_FADE
      const next = opacity < targetOpacity
        ? Math.min(targetOpacity, opacity + step)
        : Math.max(targetOpacity, opacity - step)
      vignetteOpacityRef.current = next
      if (vignetteRef.current) vignetteRef.current.style.opacity = String(next)
    }
  })

  return (
    <group ref={blockersRef}>
      {CAMERA_BLOCKERS.map(({ rect, height }, index) => (
        <mesh key={index} position={[rect.x, height / 2, rect.z]} visible={false}>
          <boxGeometry args={[rect.hw * 2, height, rect.hd * 2]} />
        </mesh>
      ))}
    </group>
  )
}
