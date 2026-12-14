import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'

export function Gallery() {
  const rect = HERO_FOOTPRINTS.gallery
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.45, 0.32, rect.hd * 2 + 0.45]} color={artPalette.stone} />
          <Box position={[0, 1.6, 0]} scale={[rect.hw * 2, 2.9, rect.hd * 2]} color={artPalette.plasterCool} />
          <Box position={[0, 0.52, 0]} scale={[rect.hw * 2 + 0.08, 0.62, rect.hd * 2 + 0.08]} color={artPalette.leafDark} />
          <Box position={[0, 3.08, 0]} scale={[rect.hw * 2 + 0.5, 0.24, rect.hd * 2 + 0.5]} color={artPalette.leafDark} />
          <Box position={[0, 3.28, 0]} scale={[rect.hw * 2 + 0.2, 0.16, rect.hd * 2 + 0.2]} color={artPalette.roofDark} />

        </>
      )}
    </Merged>
  )
}
