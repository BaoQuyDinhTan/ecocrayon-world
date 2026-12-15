import { getAsset } from './assets/registry'
import { artPalette } from '../theme'

/**
 * Scene-specific storybook lighting.
 *
 * Village: a warm high sun, a cool opposite fill, and a sand-tinted hemisphere
 * bounce so shaded facades stay colorful rather than turning green/brown.
 * Factory: warm neutral workshop light without the exterior fog or sun/shadow
 * rig, preserving a readable interior next to the brighter outdoors.
 */
export function Lights({ scene }: { scene: 'village' | 'factory' }) {
  getAsset('generated.stage.lighting')
  if (scene === 'factory') {
    return (
      <>
        <hemisphereLight args={['#FFF9EA', '#E8C99C', 1.12]} />
        <ambientLight intensity={0.2} color="#FFF4DF" />
        <directionalLight position={[4, 9, 6]} intensity={0.62} color={artPalette.lampLight} />
        <directionalLight position={[-5, 5, -4]} intensity={0.28} color={artPalette.fillLight} />
      </>
    )
  }
  return (
    <>
      <hemisphereLight args={['#E8F5FF', '#E8CEA3', 0.98]} />
      <ambientLight intensity={0.16} color="#FFF7E6" />
      <directionalLight
        castShadow
        position={[12, 30, 16]}
        intensity={2.25}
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
      <directionalLight position={[-13, 17, -17]} intensity={0.82} color={artPalette.fillLight} />
    </>
  )
}
