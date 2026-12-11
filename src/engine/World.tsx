import { Canvas } from '@react-three/fiber'
import type { Session } from '../game/session'
import { palette } from '../theme'
import { Lights } from './Lights'
import { Player } from './player/Player'
import { Village } from './village/Village'

/**
 * The 3D world. Camera and framing match the Stage 1 placeholder so the HUD
 * and spawn view carry over; Task 9 replaces the static camera with its rig.
 * `frameloop` freezes rendering while a panel is open (panel-over-frozen-3D).
 */
export function World({ frameloop }: { frameloop: Session['frameloop'] }) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={frameloop}
      camera={{ position: [0, 11, 16], rotation: [-0.57, 0, 0], fov: 48 }}
      flat
    >
      <color attach="background" args={[palette.sky]} />
      <Lights />
      <Village />
      <Player />
    </Canvas>
  )
}
