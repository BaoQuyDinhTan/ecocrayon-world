import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { VILLAGE_DOORS } from '../doors'
import { DoorZ, FlowerBox, MERGED_MESHES, SignZ, WindowZ } from './shared'

export function School() {
  const rect = HERO_FOOTPRINTS.school
  const door = VILLAGE_DOORS.school
  return (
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

          <Box position={[0, 4.3, -1]} scale={[1.55, 2.1, 1.55]} color={artPalette.plasterWarm} />
          <Box position={[0, 4.7, -0.2]} scale={[0.72, 1.05, 0.12]} color={artPalette.ink} />
          <Cylinder position={[0, 4.33, -0.13]} scale={[0.18, 0.16, 0.18]} color={artPalette.sun} />
          <Cone position={[0, 5.8, -1]} rotation={[0, Math.PI / 4, 0]} scale={[1.2, 0.95, 1.2]} color={artPalette.roof} />
          <Cylinder position={[0, 6.38, -1]} scale={[0.05, 0.22, 0.05]} color={artPalette.ink} />
          <Cylinder position={[-2.9, 4.95, -1.5]} scale={[0.05, 1.7, 0.05]} color={artPalette.timberDark} />
          <Box position={[-2.55, 5.6, -1.5]} scale={[0.7, 0.38, 0.04]} color={artPalette.sun} />
          <Sphere position={[-2.9, 5.83, -1.5]} scale={[0.09, 0.09, 0.09]} color={artPalette.leaf} />

          <DoorZ
            Box={Box}
            x={0}
            z={rect.hd + 0.08}
            facing={1}
            width={door.width}
            height={door.height}
            accent={artPalette.glassDark}
          />
          <WindowZ Box={Box} x={-2.2} y={1.9} z={rect.hd + 0.08} facing={1} />
          <WindowZ Box={Box} x={2.2} y={1.9} z={rect.hd + 0.08} facing={1} />
          <FlowerBox Box={Box} Sphere={Sphere} x={-2.2} z={rect.hd + 0.08} facing={1} />
          <FlowerBox Box={Box} Sphere={Sphere} x={2.2} z={rect.hd + 0.08} facing={1} />
          <SignZ Box={Box} x={0} y={2.55} z={rect.hd + 0.1} facing={1} width={1.45} />

          <Box position={[0, 2.2, rect.hd + 0.42]} rotation={[-0.2, 0, 0]} scale={[2.15, 0.12, 0.95]} color={artPalette.roofWarm} />
          <Box position={[-0.85, 1.98, rect.hd + 0.58]} scale={[0.08, 0.45, 0.08]} color={artPalette.timberDark} />
          <Box position={[0.85, 1.98, rect.hd + 0.58]} scale={[0.08, 0.45, 0.08]} color={artPalette.timberDark} />
        </>
      )}
    </Merged>
  )
}
