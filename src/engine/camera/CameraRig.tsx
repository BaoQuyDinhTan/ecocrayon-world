import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Raycaster, Vector3 } from 'three'
import type { Group, Intersection } from 'three'
import { useSession } from '../../game/session'
import { useGame } from '../../game/store'
import { isUnlocked } from '../../game/world'
import { shouldHandleGameKey } from '../player/input'
import { getPlayerPose } from '../player/pose'
import { clampCameraHeight } from './clampCamera'
import { stepCameraDistance } from './distanceStep'
import { cameraState } from './cameraState'
import { cameraBlockerBoxes } from './cameraBlockers'
import { dragOrbit, INITIAL_ORBIT, type Orbit } from './orbit'

const PIVOT_HEIGHT = 1.4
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
  PIVOT_HEIGHT + Math.sin(INITIAL_ORBIT.pitch) * DEFAULT_DISTANCE,
  -Math.cos(INITIAL_ORBIT.yaw) * Math.cos(INITIAL_ORBIT.pitch) * DEFAULT_DISTANCE,
]
export const INITIAL_CAMERA_TARGET: [number, number, number] = [0, PIVOT_HEIGHT, 0]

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
export function CameraRig({ reducedMotion, orbitRef }: {
  reducedMotion: boolean
  orbitRef: RefObject<Orbit>
}) {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const gardenUnlocked = useGame((store) => isUnlocked(store.state, 'garden'))

  const blockersRef = useRef<Group>(null)
  const raycaster = useMemo(() => new Raycaster(), [])
  const intersectionsRef = useRef<Intersection[]>([])
  const pivot = useMemo(() => new Vector3(), [])
  const direction = useMemo(() => new Vector3(), [])
  const lookTarget = useMemo(() => new Vector3(), [])

  const desiredRef = useRef(DEFAULT_DISTANCE)
  const distanceRef = useRef(DEFAULT_DISTANCE)
  const draggingRef = useRef(false)
  const pointerIdRef = useRef<number | null>(null)
  const lastPointerRef = useRef({ x: 0, y: 0 })
  const vignetteRef = useRef<HTMLDivElement | null>(null)
  const vignetteOpacityRef = useRef(0)

  useLayoutEffect(() => {
    // Static invisible boxes: their world matrices are needed before the first
    // raycast, which runs before the renderer's next matrix pass.
    blockersRef.current?.updateMatrixWorld(true)
  }, [gardenUnlocked])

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
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!draggingRef.current || event.pointerId !== pointerIdRef.current) return
      const dx = event.clientX - lastPointerRef.current.x
      const dy = event.clientY - lastPointerRef.current.y
      lastPointerRef.current.x = event.clientX
      lastPointerRef.current.y = event.clientY
      dragOrbit(orbitRef.current, dx, dy)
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
  }, [gl, orbitRef])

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

    const { yaw, pitch } = orbitRef.current
    const cosPitch = Math.cos(pitch)
    // The arm extends opposite the horizontal look direction.
    direction.set(
      -Math.sin(yaw) * cosPitch,
      Math.sin(pitch),
      -Math.cos(yaw) * cosPitch,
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
      {cameraBlockerBoxes(gardenUnlocked).map(({ position, size }, index) => (
        <mesh key={index} position={position} visible={false}>
          <boxGeometry args={size} />
        </mesh>
      ))}
    </group>
  )
}
