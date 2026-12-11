import { Canvas } from '@react-three/fiber'
import type { Session } from '../game/session'
import { palette } from '../theme'

export function EmptyVillage({ frameloop }: { frameloop: Session['frameloop'] }) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={frameloop}
      camera={{ position: [0, 11, 16], rotation: [-0.57, 0, 0], fov: 48 }}
      flat
    >
      <color attach="background" args={[palette.sky]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color={palette.leaf} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6, 48]} />
        <meshBasicMaterial color={palette.cream} />
      </mesh>
    </Canvas>
  )
}
