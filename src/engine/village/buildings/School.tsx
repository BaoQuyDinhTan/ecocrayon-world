import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'
import { Gable } from './Gable'

export function School() {
  const rect = HERO_FOOTPRINTS.school
  return (
    <>
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone, Sphere) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.4, 0.32, rect.hd * 2 + 0.4]} color={artPalette.stone} />
          <Box position={[0, 1.6, 0]} scale={[rect.hw * 2, 2.9, rect.hd * 2]} color={artPalette.plaster} />
          <Box position={[0, 0.55, 0]} scale={[rect.hw * 2 + 0.08, 0.7, rect.hd * 2 + 0.08]} color={artPalette.plasterWarm} />

          {/* two gabled roof planes with a ridge and a bell tower */}
          <Box position={[0, 3.88, 1.38]} rotation={[0.62, 0, 0]} scale={[7.7, 0.2, 3.2]} color={artPalette.roof} />
          <Box position={[0, 3.88, -1.38]} rotation={[-0.62, 0, 0]} scale={[7.7, 0.2, 3.2]} color={artPalette.roofDark} />
          <Box position={[0, 4.51, 0]} scale={[7.8, 0.16, 0.26]} color={artPalette.roofDark} />
          <Box position={[0, 3.02, 2.52]} scale={[7.9, 0.12, 0.24]} color={artPalette.timberDark} />
          <Box position={[0, 3.02, -2.52]} scale={[7.9, 0.12, 0.24]} color={artPalette.timberDark} />
          {/* closed attic: soffit under the eaves and plaster gable ends */}
          <Box position={[0, 3.02, 0]} scale={[7.0, 0.1, 4.9]} color={artPalette.plasterWarm} />

          <Box position={[0, 4.3, -1]} scale={[1.55, 2.1, 1.55]} color={artPalette.plasterWarm} />
          <Box position={[0, 4.7, -0.2]} scale={[0.72, 1.05, 0.12]} color={artPalette.ink} />
          <Cylinder position={[0, 4.33, -0.13]} scale={[0.18, 0.16, 0.18]} color={artPalette.sun} />
          <Cone position={[0, 5.8, -1]} rotation={[0, Math.PI / 4, 0]} scale={[1.2, 0.95, 1.2]} color={artPalette.roof} />
          <Cylinder position={[0, 6.38, -1]} scale={[0.05, 0.22, 0.05]} color={artPalette.ink} />
          <Cylinder position={[-2.9, 4.95, -1.5]} scale={[0.05, 1.7, 0.05]} color={artPalette.timberDark} />
          <Box position={[-2.55, 5.6, -1.5]} scale={[0.7, 0.38, 0.04]} color={artPalette.sun} />
          <Sphere position={[-2.9, 5.83, -1.5]} scale={[0.09, 0.09, 0.09]} color={artPalette.leaf} />

        </>
      )}
    </Merged>
    <Gable halfWidth={3.5} wallTop={3.05} ridgeY={4.51} halfDepth={2.5} />
    </>
  )
}
