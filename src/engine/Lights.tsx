import { getAsset } from './assets/registry'
import { artPalette } from '../theme'

/**
 * Warm storybook daylight. A soft sky/ground hemisphere carries the ambient
 * colour, a warm key from the south-east casts one tight 1024 shadow map over
 * the playable village, and a cool fill keeps the shaded sides readable. No
 * postprocessing, animated light or second shadow map is introduced.
 */
export function Lights() {
  getAsset('generated.stage.lighting')
  return (
    <>
      <hemisphereLight args={[artPalette.skyHorizon, artPalette.grassDark, 0.72]} />
      <ambientLight intensity={0.16} />
      <directionalLight
        castShadow
        position={[18, 27, 14]}
        intensity={1.55}
        color={artPalette.keyLight}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={1}
        shadow-camera-far={78}
        shadow-bias={-0.0008}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-14, 11, -13]} intensity={0.34} color={artPalette.fillLight} />
    </>
  )
}
