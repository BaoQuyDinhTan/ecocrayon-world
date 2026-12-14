import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'

export function Factory() {
  const rect = HERO_FOOTPRINTS.factory
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.5, 0.32, rect.hd * 2 + 0.5]} color={artPalette.stone} />
          <Box position={[0, 2, 0]} scale={[rect.hw * 2, 4, rect.hd * 2]} color={artPalette.plasterWarm} />
          <Box position={[0, 0.58, 0]} scale={[rect.hw * 2 + 0.08, 0.75, rect.hd * 2 + 0.08]} color={artPalette.timberDark} />
          <Box position={[0, 4.02, 0]} scale={[rect.hw * 2 + 0.55, 0.14, rect.hd * 2 + 0.55]} color={artPalette.roofDark} />
          <Box position={[0, 3.9, 0]} scale={[rect.hw * 2 + 0.35, 0.12, rect.hd * 2 + 0.35]} color={artPalette.ink} />
          <Box position={[0, 4.18, rect.hd + 0.1]} scale={[rect.hw * 2 + 0.55, 0.4, 0.28]} color={artPalette.roofDark} />
          <Box position={[0, 4.18, -rect.hd - 0.1]} scale={[rect.hw * 2 + 0.55, 0.4, 0.28]} color={artPalette.roofDark} />
          <Box position={[rect.hw + 0.1, 4.18, 0]} scale={[0.28, 0.4, rect.hd * 2]} color={artPalette.roofDark} />
          <Box position={[-rect.hw - 0.1, 4.18, 0]} scale={[0.28, 0.4, rect.hd * 2]} color={artPalette.roofDark} />

          {/* tall chimney with pigment bands, no smoke plume */}
          <Cylinder position={[2.4, 4.9, 1.8]} scale={[0.62, 3.8, 0.62]} color={artPalette.plasterWarm} />
          {[3.65, 4.55, 5.45].map((y, index) => (
            <Cylinder
              key={y}
              position={[2.4, y, 1.8]}
              scale={[0.68, 0.32, 0.68]}
              color={[artPalette.carrot, artPalette.leaf, artPalette.waxBlue][index]}
            />
          ))}
          <Cylinder position={[2.4, 6.85, 1.8]} scale={[0.76, 0.25, 0.76]} color={artPalette.roofDark} />
          <Cylinder position={[2.4, 7.05, 1.8]} scale={[0.58, 0.16, 0.58]} color={artPalette.ink} />

          {/* three roof vents/skylights */}
          {[-2.2, 0, 2.2].map((x, index) => (
            <group key={x}>
              <Box position={[x, 4.2, -0.7]} rotation={[0.35, 0, 0]} scale={[1.3, 0.16, 1.1]} color={artPalette.metal} />
              <Box position={[x, 4.34, -0.68]} rotation={[0.35, 0, 0]} scale={[1.05, 0.06, 0.85]} color={artPalette.glass} />
              {index === 1 && <Cylinder position={[x, 4.8, 0.9]} scale={[0.16, 1.1, 0.16]} color={artPalette.metal} />}
            </group>
          ))}

          <Cone position={[-2.2, 4.3, 1.8]} scale={[0.34, 0.45, 0.34]} color={artPalette.roof} />
        </>
      )}
    </Merged>
  )
}
