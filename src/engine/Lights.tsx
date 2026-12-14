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
      <hemisphereLight args={[artPalette.skyHorizon, artPalette.grassDark, 0.76]} />
      <ambientLight intensity={0.15} />
      <directionalLight
        castShadow
        position={[16, 28, 18]}
        intensity={1.5}
        color={artPalette.keyLight}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={1}
        shadow-camera-far={78}
        shadow-bias={-0.00045}
        shadow-normalBias={0.035}
      />
      <directionalLight position={[-14, 15, -18]} intensity={0.46} color={artPalette.fillLight} />
    </>
  )
}
