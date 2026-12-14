import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'
import { LandmarkSign } from '../signage'

export function Factory() {
  const rect = HERO_FOOTPRINTS.factory
  return (
    <>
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
          {/* cream string course, corner pilasters and downpipes give the shell depth */}
          <Box position={[0, 3.52, -rect.hd - 0.04]} scale={[rect.hw * 2 + 0.08, 0.18, 0.14]} color={artPalette.plasterCool} />
          <Box position={[0, 3.52, rect.hd + 0.04]} scale={[rect.hw * 2 + 0.08, 0.18, 0.14]} color={artPalette.plasterCool} />
          <Box position={[rect.hw + 0.04, 3.52, 0]} scale={[0.14, 0.18, rect.hd * 2 + 0.08]} color={artPalette.plasterCool} />
          <Box position={[-rect.hw - 0.04, 3.52, 0]} scale={[0.14, 0.18, rect.hd * 2 + 0.08]} color={artPalette.plasterCool} />
          {[-1, 1].map((side) => (
            <group key={side}>
              <Box position={[side * (rect.hw - 0.13), 2.15, -rect.hd + 0.02]} scale={[0.26, 3.3, 0.12]} color={artPalette.plasterWarm} />
              <Box position={[side * (rect.hw - 0.13), 3.84, -rect.hd - 0.06]} scale={[0.34, 0.16, 0.22]} color={artPalette.timberDark} />
              <Cylinder position={[side * (rect.hw - 0.47), 2.1, -rect.hd + 0.005]} scale={[0.055, 3.25, 0.055]} color={artPalette.metal} />
              <Cylinder position={[side * (rect.hw - 0.47), 3.68, -rect.hd + 0.005]} scale={[0.08, 0.14, 0.08]} color={artPalette.metalLight} />
            </group>
          ))}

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
    <LandmarkSign zone="factory" position={[0, 2.75, -rect.hd - 0.145]} rotation={[0, Math.PI, 0]} width={1.86} height={0.42} />
    </>
  )
}
