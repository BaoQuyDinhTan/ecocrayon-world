import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'
import { GalleryMural, LandmarkSign } from '../signage'

export function Gallery() {
  const rect = HERO_FOOTPRINTS.gallery
  return (
    <>
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.45, 0.32, rect.hd * 2 + 0.45]} color={artPalette.stone} />
          <Box position={[0, 1.6, 0]} scale={[rect.hw * 2, 2.9, rect.hd * 2]} color={artPalette.plasterCool} />
          <Box position={[0, 0.52, 0]} scale={[rect.hw * 2 + 0.08, 0.62, rect.hd * 2 + 0.08]} color={artPalette.leafDark} />
          <Box position={[0, 3.08, 0]} scale={[rect.hw * 2 + 0.5, 0.24, rect.hd * 2 + 0.5]} color={artPalette.leafDark} />
          <Box position={[0, 3.28, 0]} scale={[rect.hw * 2 + 0.2, 0.16, rect.hd * 2 + 0.2]} color={artPalette.roofDark} />
          {/* entrance lintel and column capitals frame the doorway */}
          <Box position={[rect.hw + 0.24, 2.88, 1.9]} scale={[0.62, 0.16, 2.95]} color={artPalette.plasterCool} />
          <Box position={[rect.hw + 0.26, 3.22, 1.9]} scale={[0.72, 0.12, 3.1]} color={artPalette.timberLight} />
          <Box position={[rect.hw + 0.12, 2.74, 1.9]} scale={[0.24, 0.24, 2.45]} color={artPalette.leafDark} />
          {[0.78, 1.24, 1.7, 2.16, 2.62, 3.02].map((z, index) => (
            <Box
              key={z}
              position={[rect.hw + 0.255, 2.74, z]}
              scale={[0.06, 0.14, 0.18]}
              color={[artPalette.leaf, artPalette.sun, artPalette.carrot, artPalette.sky][index % 4]}
            />
          ))}
        </>
      )}
    </Merged>
    <GalleryMural position={[rect.hw + 0.20, 1.8, -1.25]} rotation={[0, Math.PI / 2, 0]} width={2.36} height={2.02} />
    <LandmarkSign zone="gallery" position={[rect.hw + 0.29, 2.58, 1.9]} rotation={[0, Math.PI / 2, 0]} width={1.45} height={0.42} />
    </>
  )
}
