import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'
import { LandmarkSign } from '../signage'
import { FACTORY_ROOF, factoryParapets } from './factoryRoof'
import { factoryTrimBoxes } from './factoryTrim'

export function Factory() {
  const rect = HERO_FOOTPRINTS.factory
  return (
    <>
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone) => (
        <>
          <Box position={[0, 0.16, 0]} scale={[rect.hw * 2 + 0.5, 0.32, rect.hd * 2 + 0.5]} color={artPalette.stone} />
          {/* Wall rises from the plinth top; dado rises from the same seam. */}
          <Box position={[0, 2.15, 0]} scale={[rect.hw * 2, 3.7, rect.hd * 2]} color={artPalette.plasterWarm} />
          <Box position={[0, 0.6375, 0]} scale={[rect.hw * 2 + 0.08, 0.635, rect.hd * 2 + 0.08]} color={artPalette.timberDark} />
          <Box position={[0, FACTORY_ROOF.deckY, 0]} scale={[rect.hw * 2 + 0.55, FACTORY_ROOF.deckHeight, rect.hd * 2 + 0.55]} color={artPalette.roofDark} />
          <Box position={[0, 3.9, 0]} scale={[rect.hw * 2 + 0.35, 0.12, rect.hd * 2 + 0.35]} color={artPalette.ink} />
          {factoryParapets(rect).map((part) => (
            <Box key={part.id} position={part.position} scale={part.scale} color={artPalette.roofDark} />
          ))}
          {/* cream string course, corner pilasters and downpipes give the shell depth */}
          {factoryTrimBoxes(rect).map((part) => (
            <Box key={part.id} position={part.position} scale={part.scale} color={part.color} />
          ))}
          {[-1, 1].map((side) => (
            <group key={side}>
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

          {/* Blue-painted louver shutters and a round wax-seal medallion give
              the bright workshop facade the same cared-for trim language as
              the school and studio. */}
          {[-2.6, 2.6].flatMap((wx) => ([-1, 1] as const).map((side) => (
            <group key={`factory-shutter-${wx}-${side}`}>
              <Box
                position={[wx + side * 0.67, 2.05, -rect.hd - 0.045]}
                scale={[0.21, 1.14, 0.09]}
                color={artPalette.waxBlue}
              />
              <Box
                position={[wx + side * 0.67, 2.05, -rect.hd - 0.098]}
                scale={[0.145, 0.96, 0.022]}
                color={artPalette.sky}
              />
              {[-0.28, 0, 0.28].map((dy) => (
                <Box
                  key={dy}
                  position={[wx + side * 0.67, 2.05 + dy, -rect.hd - 0.114]}
                  scale={[0.165, 0.038, 0.014]}
                  color={artPalette.plasterCool}
                />
              ))}
            </group>
          )))}
          <Cylinder
            position={[0, 3.215, -rect.hd - 0.06]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[0.19, 0.12, 0.19]}
            color={artPalette.plasterCool}
          />
          <Cylinder
            position={[0, 3.215, -rect.hd - 0.135]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[0.13, 0.03, 0.13]}
            color={artPalette.sun}
          />
          <Cylinder
            position={[0, 3.215, -rect.hd - 0.154]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[0.068, 0.02, 0.068]}
            color={artPalette.carrot}
          />
        </>
      )}
    </Merged>
    <LandmarkSign zone="factory" position={[0, 2.75, -rect.hd - 0.145]} rotation={[0, Math.PI, 0]} width={1.86} height={0.42} />
    </>
  )
}
