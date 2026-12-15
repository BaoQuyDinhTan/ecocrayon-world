import { Canvas, useThree } from '@react-three/fiber'
import { createRef, useLayoutEffect, useMemo } from 'react'
import { NeutralToneMapping } from 'three'
import type { AvatarPreset } from './character/avatars'
import { PlayerModel, type PlayerPartRefs } from './PlayerModel'

/**
 * Small studio-lit live portrait of the actual rigged avatar for the Avatar
 * Setup cards. It uses the same baked geometry as the world character so the
 * preview always matches the in-game hats, hair, face and outfit, with its own
 * three-quarter camera and warm/cool portrait light.
 */
function PreviewScene({ preset }: { preset: AvatarPreset }) {
  const invalidate = useThree((state) => state.invalidate)
  const parts = useMemo<PlayerPartRefs>(() => ({
    body: createRef(),
    upper: createRef(),
    head: createRef(),
    armLeft: createRef(),
    armRight: createRef(),
    elbowLeft: createRef(),
    elbowRight: createRef(),
    legLeft: createRef(),
    legRight: createRef(),
    kneeLeft: createRef(),
    kneeRight: createRef(),
  }), [])

  useLayoutEffect(() => {
    if (parts.body.current) parts.body.current.rotation.y = 0.38
    if (parts.armLeft.current) parts.armLeft.current.rotation.z = -0.11
    if (parts.armRight.current) parts.armRight.current.rotation.z = 0.11
    if (parts.elbowLeft.current) parts.elbowLeft.current.rotation.x = -0.16
    if (parts.elbowRight.current) parts.elbowRight.current.rotation.x = -0.16
    invalidate()
  }, [parts, invalidate])

  return (
    <>
      <hemisphereLight args={['#FFF6E4', '#D6C4A0', 1.25]} />
      <ambientLight intensity={0.22} color="#FFF7E8" />
      <directionalLight position={[2.6, 4.4, 4.2]} intensity={2.15} color="#FFF1CC" />
      <directionalLight position={[-3.2, 2.4, -2.4]} intensity={0.8} color="#C7E3FF" />
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.4, 24]} />
        <meshBasicMaterial color="#263b2d" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <PlayerModel preset={preset} parts={parts} />
    </>
  )
}

export function CharacterPreview({ preset }: { preset: AvatarPreset }) {
  return (
    <div className="character-preview" data-preset={preset} aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0.22, 1.18, 4.32], fov: 24, near: 0.1, far: 20 }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, 0.87, 0)
          gl.toneMapping = NeutralToneMapping
          gl.toneMappingExposure = 1.04
        }}
      >
        <PreviewScene preset={preset} />
      </Canvas>
    </div>
  )
}
