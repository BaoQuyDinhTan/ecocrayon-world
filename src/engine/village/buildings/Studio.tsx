import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'
import { LandmarkSign } from '../signage'

export function Studio() {
  const rect = HERO_FOOTPRINTS.studio
  return (
    <>
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Sphere, Cone) => (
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
          {/* fascia under the roof slab and corner boards */}
          <Box position={[0, 2.86, -rect.hd - 0.05]} scale={[rect.hw * 2 + 0.3, 0.14, 0.14]} color={artPalette.timberLight} />
          <Box position={[0, 2.86, rect.hd + 0.05]} scale={[rect.hw * 2 + 0.3, 0.14, 0.14]} color={artPalette.timberLight} />
          {[-1, 1].map((side) => (
            <group key={side}>
              <Box position={[side * (rect.hw - 0.1), 1.68, -rect.hd + 0.02]} scale={[0.16, 2.5, 0.08]} color={artPalette.plasterWarm} />
              <Box position={[side * (rect.hw - 0.1), 1.68, rect.hd - 0.02]} scale={[0.16, 2.5, 0.08]} color={artPalette.plasterWarm} />
            </group>
          ))}
          {([-1, 1] as const).map((side) => (
            <group key={`studio-shutter-${side}`}>
              <Box
                position={[-1.85 + side * 0.84, 1.85, -rect.hd - 0.045]}
                scale={[0.22, 1.22, 0.09]}
                color={artPalette.leafDark}
              />
              <Box
                position={[-1.85 + side * 0.84, 1.85, -rect.hd - 0.098]}
                scale={[0.15, 1.02, 0.022]}
                color={artPalette.leaf}
              />
              {[-0.32, 0, 0.32].map((dy) => (
                <Box
                  key={dy}
                  position={[-1.85 + side * 0.84, 1.85 + dy, -rect.hd - 0.114]}
                  scale={[0.17, 0.038, 0.014]}
                  color={artPalette.plasterCool}
                />
              ))}
            </group>
          ))}
          {/* painter's pennant line: four wax colours under the eave */}
          <Box position={[-0.35, 2.77, -rect.hd - 0.13]} scale={[4.6, 0.03, 0.03]} color={artPalette.ink} />
          {[-1.85, -1.25, -0.65, -0.05, 0.55, 1.15].map((x, index) => (
            <Cone
              key={x}
              position={[x, 2.64, -rect.hd - 0.14]}
              rotation={[Math.PI, 0, 0]}
              scale={[0.11, 0.28, 0.07]}
              color={[artPalette.leaf, artPalette.sun, artPalette.carrot, artPalette.sky][index % 4]}
            />
          ))}

        </>
      )}
    </Merged>
    <LandmarkSign zone="studio" position={[1.55, 2.2, -rect.hd - 0.145]} rotation={[0, Math.PI, 0]} width={0.9} height={0.41} />
    </>
  )
}
