import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Raycaster, Vector3 } from 'three'
import type { Group, Intersection } from 'three'
import { useActiveScene, useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { isUnlocked } from '../../game/world'
import { shouldHandleGameKey } from '../player/input'
import { CAMERA_PIVOT_HEIGHT, cameraPivotY, getPlayerPose } from '../player/pose'
import { clampCameraHeight } from './clampCamera'
import { stepCameraDistance } from './distanceStep'
import { cameraState } from './cameraState'
import { sceneCameraBlockerBoxes, sceneCameraKeepInside } from './cameraBlockers'
import { AVATAR_HIDE_DISTANCE, CAMERA_CLEARANCE, CAMERA_RADIUS, clampPointToVolume } from './cameraVolume'
import { INITIAL_ORBIT, type Orbit } from './orbit'
import { bindCameraInput, type CameraInputProps } from './cameraInput'

const DEFAULT_DISTANCE = 3.5
const MIN_DISTANCE = 1.2
const MAX_DISTANCE = 6
const ZOOM_STEP = 0.5
const WHEEL_STEP = 0.5

const MAX_FRAME_DT = 0.05
const VIGNETTE_FADE = 0.15
const VIGNETTE_GRADIENT =
  'radial-gradient(ellipse at center, rgba(20, 26, 20, 0) 42%, rgba(20, 26, 20, 0.72) 100%)'

export const CAMERA_FOV = 48
export const CAMERA_NEAR = 0.1

// Player SPAWN is (0, 0) with yaw 0 (+Z); the camera starts behind it, at
// negative z, and looks south over the plaza toward the factory and studio.
export const INITIAL_CAMERA_POSITION: [number, number, number] = [
  -Math.sin(INITIAL_ORBIT.yaw) * Math.cos(INITIAL_ORBIT.pitch) * DEFAULT_DISTANCE,
  CAMERA_PIVOT_HEIGHT + Math.sin(INITIAL_ORBIT.pitch) * DEFAULT_DISTANCE,
  -Math.cos(INITIAL_ORBIT.yaw) * Math.cos(INITIAL_ORBIT.pitch) * DEFAULT_DISTANCE,
]
export const INITIAL_CAMERA_TARGET: [number, number, number] = [0, CAMERA_PIVOT_HEIGHT, 0]

function clampDistance(distance: number): number {
  return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, distance))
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
 * drag sets the orbit, and the wheel and `-`/`=` zoom.
 */
export function CameraRig({ reducedMotion, orbitRef, keysRef, cameraInputRef, onCameraStatus, onCameraReady }: {
  reducedMotion: boolean
  orbitRef: RefObject<Orbit>
  keysRef: RefObject<Set<string>>
} & CameraInputProps) {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const activeScene = useActiveScene()
  const gardenUnlocked = useGame((store) => isUnlocked(store.state, 'garden'))
  const blockers = sceneCameraBlockerBoxes(activeScene, gardenUnlocked)
  const keepInside = sceneCameraKeepInside(activeScene)

  const blockersRef = useRef<Group>(null)
  const raycaster = useMemo(() => new Raycaster(), [])
  const intersectionsRef = useRef<Intersection[]>([])
  const pivot = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const right = useMemo(() => new Vector3(), [])
  const rayDirection = useMemo(() => new Vector3(), [])
  const lookTarget = useMemo(() => new Vector3(), [])

  const desiredRef = useRef(DEFAULT_DISTANCE)
  const distanceRef = useRef(DEFAULT_DISTANCE)
  const notify = useRef(onCameraStatus)
  const ready = useRef(onCameraReady)
  const vignetteRef = useRef<HTMLDivElement | null>(null)
  const vignetteOpacityRef = useRef(0)

  useLayoutEffect(() => {
    // Static invisible boxes: their world matrices are needed before the first
    // raycast, which runs before the renderer's next matrix pass. Swapping
    // scenes replaces this set, so refresh the matrices on every swap.
    blockersRef.current?.updateMatrixWorld(true)
  }, [activeScene, gardenUnlocked])

  useLayoutEffect(() => { notify.current = onCameraStatus }, [onCameraStatus])
  useLayoutEffect(() => { ready.current = onCameraReady }, [onCameraReady])
  const canvas = gl.domElement
  useLayoutEffect(() => {
    const input = bindCameraInput(canvas, orbitRef.current, keysRef.current,
      status => notify.current?.(status),
      step => { desiredRef.current = clampDistance(desiredRef.current + step * WHEEL_STEP) },
    )
    if (cameraInputRef) cameraInputRef.current = input
    // R3F renders Canvas children in a separate root, so this can run after the
    // DOM WorldScreen effect; notify it once the input is actually bound.
    ready.current?.()
    return () => {
      if (cameraInputRef?.current === input) cameraInputRef.current = null
      input.dispose()
    }
  }, [canvas, orbitRef, keysRef, cameraInputRef])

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
    cameraState.yaw = 0
    cameraState.distance = 0
    cameraState.position = { x: 0, y: 0, z: 0 }
  }, [])

  useFrame((_, delta) => {
    const dt = clampDt(delta)
    const pose = getPlayerPose()

    const { yaw, pitch } = orbitRef.current
    // Read-only probe for the E2E steering helper; no gameplay consumer.
    cameraState.yaw = yaw
    const cosPitch = Math.cos(pitch)
    // The arm extends opposite the horizontal look direction.
    direction.set(
      -Math.sin(yaw) * cosPitch,
      Math.sin(pitch),
      -Math.cos(yaw) * cosPitch,
    )
    pivot.set(pose.x, cameraPivotY(pose.y ?? 0), pose.z)

    // Three rays approximate a finite camera radius: the centre line plus two
    // horizontal shoulders. The nearest hit governs the arm.
    let hit = Infinity
    if (blockersRef.current) {
      right.set(direction.z, 0, -direction.x)
      if (right.lengthSq() < 1e-8) right.set(1, 0, 0)
      right.normalize()
      const targets = [
        { x: pivot.x + direction.x * desiredRef.current, y: pivot.y + direction.y * desiredRef.current, z: pivot.z + direction.z * desiredRef.current },
        { x: pivot.x + direction.x * desiredRef.current + right.x * 0.22, y: pivot.y + direction.y * desiredRef.current, z: pivot.z + direction.z * desiredRef.current + right.z * 0.22 },
        { x: pivot.x + direction.x * desiredRef.current - right.x * 0.22, y: pivot.y + direction.y * desiredRef.current, z: pivot.z + direction.z * desiredRef.current - right.z * 0.22 },
      ]
      for (const target of targets) {
        rayDirection.set(target.x - pivot.x, target.y - pivot.y, target.z - pivot.z)
        if (rayDirection.lengthSq() < 1e-8) continue
        rayDirection.normalize()
        intersectionsRef.current.length = 0
        raycaster.set(pivot, rayDirection)
        raycaster.intersectObjects(blockersRef.current.children, false, intersectionsRef.current)
        const nearest = intersectionsRef.current[0]
        if (nearest && nearest.distance < hit) hit = nearest.distance
      }
    }
    const effectiveHit = hit === Infinity
      ? Infinity
      : Math.max(0, hit - CAMERA_RADIUS - CAMERA_CLEARANCE)

    const distanceStep = stepCameraDistance(
      distanceRef.current,
      desiredRef.current,
      effectiveHit,
      dt,
      reducedMotion,
    )
    distanceRef.current = distanceStep.distance

    let distance = distanceStep.distance
    let point = {
      x: pivot.x + direction.x * distance,
      y: clampCameraHeight(pivot.y + direction.y * distance),
      z: pivot.z + direction.z * distance,
    }
    if (keepInside !== null) {
      point = clampPointToVolume(point, keepInside, CAMERA_RADIUS)
      distance = Math.hypot(point.x - pivot.x, point.y - pivot.y, point.z - pivot.z)
    }
    cameraState.hidePlayer = distanceStep.ladder.hidePlayer || distance < AVATAR_HIDE_DISTANCE
    cameraState.mode = distanceStep.ladder.mode
    cameraState.distance = distance
    cameraState.position = { x: point.x, y: point.y, z: point.z }
    camera.position.set(point.x, point.y, point.z)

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
      {blockers.map(({ position, size }, index) => (
        <mesh key={index} position={position} visible={false}>
          <boxGeometry args={size} />
        </mesh>
      ))}
    </group>
  )
}
