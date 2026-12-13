import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { DoorX, FlowerBox, MERGED_MESHES, WindowZ } from './shared'

export function Gallery() {
  const rect = HERO_FOOTPRINTS.gallery
  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone, Sphere) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.45, 0.32, rect.hd * 2 + 0.45]} color={artPalette.stone} />
          <Box position={[0, 1.6, 0]} scale={[rect.hw * 2, 2.9, rect.hd * 2]} color={artPalette.plasterCool} />
          <Box position={[0, 0.52, 0]} scale={[rect.hw * 2 + 0.08, 0.62, rect.hd * 2 + 0.08]} color={artPalette.leafDark} />
          <Box position={[0, 3.08, 0]} scale={[rect.hw * 2 + 0.5, 0.24, rect.hd * 2 + 0.5]} color={artPalette.leafDark} />
          <Box position={[0, 3.28, 0]} scale={[rect.hw * 2 + 0.2, 0.16, rect.hd * 2 + 0.2]} color={artPalette.roofDark} />

          {/* the plaza-facing frame: four bars, a paper canvas and a small sun/leaf study */}
          <Box position={[rect.hw + 0.08, 3.05, -1.25]} scale={[0.14, 0.42, 2.95]} color={artPalette.timberDark} />
          <Box position={[rect.hw + 0.08, 0.55, -1.25]} scale={[0.14, 0.42, 2.95]} color={artPalette.timberDark} />
          <Box position={[rect.hw + 0.08, 1.8, -2.7]} scale={[0.14, 2.95, 0.42]} color={artPalette.timberDark} />
          <Box position={[rect.hw + 0.08, 1.8, 0.2]} scale={[0.14, 2.95, 0.42]} color={artPalette.timberDark} />
          <Box position={[rect.hw + 0.02, 1.8, -1.25]} scale={[0.1, 2.55, 2.55]} color={artPalette.cream} />
          <Sphere position={[rect.hw + 0.12, 2.3, -1.85]} scale={[0.28, 0.28, 0.08]} color={artPalette.sun} />
          <Box position={[rect.hw + 0.12, 1.45, -0.7]} rotation={[0, 0, 0.5]} scale={[0.24, 0.48, 0.08]} color={artPalette.leaf} />
          <Box position={[rect.hw + 0.12, 1.18, -1.1]} rotation={[0, 0, -0.4]} scale={[0.2, 0.38, 0.08]} color={artPalette.leafLight} />

          <DoorX Box={Box} x={rect.hw + 0.08} z={1.9} facing={1} width={1.25} height={2.0} accent={artPalette.leafDark} />
          <WindowZ Box={Box} x={-1.8} y={1.9} z={-rect.hd - 0.08} facing={-1} width={1.1} height={1.0} />
          <WindowZ Box={Box} x={1.8} y={1.9} z={-rect.hd - 0.08} facing={-1} width={1.1} height={1.0} />
          <FlowerBox Box={Box} Sphere={Sphere} x={-1.8} z={-rect.hd - 0.08} facing={-1} />

          {/* entrance columns and a frame plaque above the door */}
          {[0.95, 2.85].map((z) => (
            <group key={z}>
              <Cylinder position={[rect.hw + 0.35, 1.4, z]} scale={[0.18, 2.8, 0.18]} color={artPalette.plaster} />
              <Box position={[rect.hw + 0.35, 2.88, z]} scale={[0.48, 0.16, 0.48]} color={artPalette.leaf} />
              <Box position={[rect.hw + 0.35, 0.1, z]} scale={[0.48, 0.2, 0.48]} color={artPalette.stone} />
            </group>
          ))}
          <Box position={[rect.hw + 0.42, 2.58, 1.9]} scale={[0.1, 0.62, 1.6]} color={artPalette.cream} />
          <Box position={[rect.hw + 0.48, 2.58, 1.46]} scale={[0.04, 0.32, 0.32]} color={artPalette.leaf} />
          <Box position={[rect.hw + 0.48, 2.58, 1.9]} scale={[0.04, 0.32, 0.32]} color={artPalette.sun} />
          <Box position={[rect.hw + 0.48, 2.58, 2.34]} scale={[0.04, 0.32, 0.32]} color={artPalette.carrot} />

          {/* a bench set back beside the entrance, and two planters */}
          <Box position={[rect.hw + 1.3, 0.38, -2.45]} scale={[0.46, 0.16, 1.5]} color={artPalette.timberLight} />
          <Box position={[rect.hw + 1.05, 0.2, -2.0]} scale={[0.12, 0.4, 0.12]} color={artPalette.timberDark} />
          <Box position={[rect.hw + 1.05, 0.2, -2.9]} scale={[0.12, 0.4, 0.12]} color={artPalette.timberDark} />
          <Cylinder position={[rect.hw + 0.9, 0.42, -0.3]} scale={[0.3, 0.5, 0.3]} color={artPalette.timber} />
          <Sphere position={[rect.hw + 0.9, 0.78, -0.3]} scale={[0.34, 0.3, 0.34]} color={artPalette.leaf} />
          <Cone position={[rect.hw + 0.9, 1.02, -0.3]} scale={[0.18, 0.4, 0.18]} color={artPalette.flowerPink} />
        </>
      )}
    </Merged>
  )
}
