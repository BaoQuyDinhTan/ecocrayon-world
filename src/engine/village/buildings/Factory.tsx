import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { DoorZ, MERGED_MESHES, SignZ, WindowX, WindowZ } from './shared'

export function Factory() {
  const rect = HERO_FOOTPRINTS.factory
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone, Sphere) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.5, 0.32, rect.hd * 2 + 0.5]} color={artPalette.stone} />
          <Box position={[0, 1.75, 0]} scale={[rect.hw * 2, 3.1, rect.hd * 2]} color={artPalette.plasterWarm} />
          <Box position={[0, 0.58, 0]} scale={[rect.hw * 2 + 0.08, 0.75, rect.hd * 2 + 0.08]} color={artPalette.timberDark} />
          <Box position={[0, 3.34, 0]} scale={[rect.hw * 2 + 0.55, 0.28, rect.hd * 2 + 0.55]} color={artPalette.ink} />
          <Box position={[0, 3.6, rect.hd + 0.1]} scale={[rect.hw * 2 + 0.55, 0.4, 0.28]} color={artPalette.roofDark} />
          <Box position={[0, 3.6, -rect.hd - 0.1]} scale={[rect.hw * 2 + 0.55, 0.4, 0.28]} color={artPalette.roofDark} />
          <Box position={[rect.hw + 0.1, 3.6, 0]} scale={[0.28, 0.4, rect.hd * 2]} color={artPalette.roofDark} />
          <Box position={[-rect.hw - 0.1, 3.6, 0]} scale={[0.28, 0.4, rect.hd * 2]} color={artPalette.roofDark} />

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
              <Box position={[x, 3.56, -0.7]} rotation={[0.35, 0, 0]} scale={[1.3, 0.16, 1.1]} color={artPalette.metal} />
              <Box position={[x, 3.7, -0.68]} rotation={[0.35, 0, 0]} scale={[1.05, 0.06, 0.85]} color={artPalette.glass} />
              {index === 1 && <Cylinder position={[x, 4.1, 0.9]} scale={[0.16, 1.1, 0.16]} color={artPalette.metal} />}
            </group>
          ))}

          <DoorZ Box={Box} x={0} z={-rect.hd - 0.08} facing={-1} width={1.35} height={2.1} accent={artPalette.ink} />
          <WindowZ Box={Box} x={-2.6} y={2.05} z={-rect.hd - 0.08} facing={-1} width={1.05} height={0.85} />
          <WindowZ Box={Box} x={2.6} y={2.05} z={-rect.hd - 0.08} facing={-1} width={1.05} height={0.85} />
          <WindowX Box={Box} x={-rect.hw - 0.08} y={2.0} z={0.8} facing={-1} width={1.0} height={0.8} />

          <SignZ Box={Box} x={0} y={2.75} z={-rect.hd - 0.12} facing={-1} width={2.0} accent={artPalette.carrot} />
          {[-0.62, 0, 0.62].map((x, index) => (
            <Box
              key={x}
              position={[x, 2.74, -rect.hd - 0.2]}
              rotation={[0, 0, 0.18]}
              scale={[0.16, 0.55, 0.06]}
              color={[artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index]}
            />
          ))}

          {/* pipes on the west wall and crates beside the entrance */}
          <Cylinder position={[-rect.hw - 0.16, 2.45, 1.2]} rotation={[Math.PI / 2, 0, 0]} scale={[0.12, 3.8, 0.12]} color={artPalette.metal} />
          <Cylinder position={[-rect.hw - 0.16, 1.15, 1.2]} rotation={[Math.PI / 2, 0, 0]} scale={[0.09, 3.8, 0.09]} color={artPalette.metalLight} />
          <Box position={[-3.2, 0.55, -2.25]} scale={[0.9, 0.8, 0.9]} color={artPalette.timber} />
          <Box position={[-2.5, 0.45, -2.5]} scale={[0.7, 0.6, 0.7]} color={artPalette.timberLight} />
          <Box position={[-3.05, 1.02, -2.3]} scale={[0.74, 0.16, 0.74]} color={artPalette.timberDark} />
          <Cylinder position={[3.25, 0.55, -2.3]} scale={[0.38, 1.1, 0.38]} color={artPalette.waxBlue} />
          <Cylinder position={[3.25, 1.14, -2.3]} scale={[0.4, 0.12, 0.4]} color={artPalette.ink} />

          {/* door awning and loading step */}
          <Box position={[0, 2.42, -rect.hd - 0.55]} rotation={[0.18, 0, 0]} scale={[2.4, 0.12, 1.1]} color={artPalette.roofWarm} />
          <Box position={[0, 0.12, -rect.hd - 0.8]} scale={[2.5, 0.18, 1.2]} color={artPalette.stoneLight} />
          <Box position={[-1.1, 2.25, -rect.hd - 0.55]} scale={[0.08, 0.4, 0.08]} color={artPalette.ink} />
          <Box position={[1.1, 2.25, -rect.hd - 0.55]} scale={[0.08, 0.4, 0.08]} color={artPalette.ink} />

          <Sphere position={[0.74, 1.32, -rect.hd - 0.2]} scale={[0.09, 0.09, 0.09]} color={artPalette.sun} />
          <Cone position={[-2.2, 3.95, 1.8]} scale={[0.34, 0.45, 0.34]} color={artPalette.roof} />
        </>
      )}
    </Merged>
  )
}
