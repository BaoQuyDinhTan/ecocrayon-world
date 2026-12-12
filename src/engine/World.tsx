import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import type { Session } from '../game/session'
import { useGame } from '../game/store'
import { useReducedMotion } from '../lib/useReducedMotion'
import { palette } from '../theme'
import {
  CAMERA_FOV,
  CAMERA_NEAR,
  CameraRig,
  INITIAL_CAMERA_POSITION,
  INITIAL_CAMERA_TARGET,
} from './camera/CameraRig'
import { INITIAL_ORBIT } from './camera/orbit'
import type { CameraInputProps } from './camera/cameraInput'
export type { CameraInput, CameraStatus } from './camera/cameraInput'
import { Lights } from './Lights'
import { Player } from './player/Player'
import { Village } from './village/Village'

/**
 * The 3D world. The phase-2 camera rig starts in a true third-person view
 * behind the spawn — the camera is primed here so the very first rendered frame
 * is already framed, with no lerp from the Stage 1 overhead placeholder.
 * `frameloop` freezes rendering while a panel is open (panel-over-frozen-3D).
 */
export function World({ frameloop, ...controls }: { frameloop: Session['frameloop'] } & CameraInputProps) {
  const savedReducedMotion = useGame((store) => store.state.settings.reducedMotion)
  const reducedMotion = useReducedMotion(savedReducedMotion)
  const orbitRef = useRef({ ...INITIAL_ORBIT })
  const keysRef = useRef(new Set<string>())

  return (
    <Canvas
      aria-hidden="true"
      frameloop={frameloop}
      camera={{ position: INITIAL_CAMERA_POSITION, fov: CAMERA_FOV, near: CAMERA_NEAR }}
      onCreated={({ camera }) => {
        camera.position.set(...INITIAL_CAMERA_POSITION)
        camera.lookAt(...INITIAL_CAMERA_TARGET)
      }}
      flat
    >
      <color attach="background" args={[palette.sky]} />
      <Lights />
      <Village />
      <Player reducedMotion={reducedMotion} orbitRef={orbitRef} keysRef={keysRef} />
      <CameraRig reducedMotion={reducedMotion} orbitRef={orbitRef} keysRef={keysRef} {...controls} />
    </Canvas>
  )
}
