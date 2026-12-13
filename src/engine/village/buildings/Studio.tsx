import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { DoorZ, FlowerBox, MERGED_MESHES, SignZ, WindowX, WindowZ } from './shared'

export function Studio() {
  const rect = HERO_FOOTPRINTS.studio
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone, Sphere) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.45, 0.32, rect.hd * 2 + 0.45]} color={artPalette.stone} />
          <Box position={[0, 1.55, 0]} scale={[rect.hw * 2, 2.8, rect.hd * 2]} color={artPalette.plasterRose} />
          <Box position={[0, 0.5, 0]} scale={[rect.hw * 2 + 0.08, 0.62, rect.hd * 2 + 0.08]} color={artPalette.plasterWarm} />
          <Box position={[0, 3.0, 0]} scale={[rect.hw * 2 + 0.4, 0.22, rect.hd * 2 + 0.4]} color={artPalette.roofDark} />
          <Box position={[0, 3.16, -1.4]} rotation={[0.36, 0, 0]} scale={[2.0, 0.12, 2.0]} color={artPalette.glass} />
          <Box position={[0, 3.28, -1.4]} scale={[2.2, 0.1, 0.16]} color={artPalette.timberDark} />

          {/* rooftop easel and canvas: the studio's silhouette */}
          <Box position={[-0.7, 4.35, 0.35]} rotation={[0, 0, -0.28]} scale={[0.14, 2.5, 0.14]} color={artPalette.timber} />
          <Box position={[0.7, 4.35, 0.35]} rotation={[0, 0, 0.28]} scale={[0.14, 2.5, 0.14]} color={artPalette.timber} />
          <Box position={[0, 3.85, 0.45]} rotation={[0, 0, 0.2]} scale={[1.8, 0.12, 0.12]} color={artPalette.timberLight} />
          <Box position={[0, 4.5, -0.12]} rotation={[0.32, 0, 0]} scale={[1.55, 1.2, 0.1]} color={artPalette.cream} />
          <Sphere position={[-0.3, 4.62, -0.22]} scale={[0.22, 0.2, 0.06]} color={artPalette.sun} />
          <Box position={[0.28, 4.4, -0.22]} rotation={[0, 0, -0.4]} scale={[0.16, 0.48, 0.06]} color={artPalette.leaf} />
          <Box position={[0.55, 4.25, -0.22]} rotation={[0, 0, 0.3]} scale={[0.12, 0.38, 0.06]} color={artPalette.carrot} />

          <DoorZ Box={Box} x={0} z={-rect.hd - 0.08} facing={-1} width={1.2} height={1.95} accent={artPalette.glassDark} />
          <WindowZ Box={Box} x={-1.85} y={1.85} z={-rect.hd - 0.08} facing={-1} width={1.15} height={1.1} />
          <WindowX Box={Box} x={-rect.hw - 0.08} y={1.85} z={0.4} facing={-1} width={1.2} height={1.0} />
          <FlowerBox Box={Box} Sphere={Sphere} x={-1.85} z={-rect.hd - 0.08} facing={-1} />
          <SignZ Box={Box} x={1.55} y={2.2} z={-rect.hd - 0.1} facing={-1} width={1.0} accent={artPalette.sky} />

          {/* striped awning over the north window/door */}
          {[-2.5, -1.9, -1.3, -0.7, -0.1, 0.5].map((x, index) => (
            <Box
              key={x}
              position={[x, 2.55, -rect.hd - 0.45]}
              rotation={[0.22, 0, 0]}
              scale={[0.6, 0.1, 1.05]}
              color={index % 2 === 0 ? artPalette.cream : artPalette.sun}
            />
          ))}

          {/* brush pot and a bench of paint pots beside the door */}
          <Cylinder position={[2.15, 0.38, -3.4]} scale={[0.24, 0.55, 0.24]} color={artPalette.timber} />
          {[-0.1, 0, 0.1].map((x, index) => (
            <Cylinder
              key={x}
              position={[2.15 + x, 0.85, -3.4 + (index % 2) * 0.08]}
              rotation={[0, 0, (index - 1) * 0.18]}
              scale={[0.035, 0.75, 0.035]}
              color={[artPalette.leaf, artPalette.carrot, artPalette.sky][index]}
            />
          ))}
          <Box position={[1.9, 0.42, -3.45]} scale={[1.2, 0.18, 0.7]} color={artPalette.timberLight} />
          {[-0.35, 0, 0.35].map((x, index) => (
            <Cylinder
              key={x}
              position={[1.9 + x, 0.62, -3.45]}
              scale={[0.12, 0.24, 0.12]}
              color={[artPalette.waxRed, artPalette.waxGreen, artPalette.waxBlue][index]}
            />
          ))}
          <Cone position={[2.95, 0.9, -3.2]} scale={[0.3, 0.7, 0.3]} color={artPalette.leaf} />
          <Cylinder position={[2.95, 0.4, -3.2]} scale={[0.22, 0.32, 0.22]} color={artPalette.timber} />
        </>
      )}
    </Merged>
  )
}
