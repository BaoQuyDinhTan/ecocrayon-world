import { Merged } from '@react-three/drei'
import { artPalette } from '../../../theme'
import { HERO_FOOTPRINTS } from '../../worldLayout'
import { MERGED_MESHES } from './shared'
import { Gable } from './Gable'
import { SCHOOL_OCULUS as OCULUS, SCHOOL_ROOF, schoolRoofSlabs, schoolRoofTopY } from './schoolRoof'
import { LandmarkSign } from '../signage'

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
          <Box position={[0, 0.93, 0]} scale={[rect.hw * 2 + 0.12, 0.07, rect.hd * 2 + 0.12]} color={artPalette.timberLight} />
          {/* front corner boards and classroom band */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <Box position={[side * (rect.hw - 0.07), 1.72, rect.hd - 0.01]} scale={[0.18, 2.5, 0.08]} color={artPalette.plasterWarm} />
              <Box position={[side * (rect.hw - 0.07), 1.72, -rect.hd + 0.01]} scale={[0.18, 2.5, 0.08]} color={artPalette.plasterWarm} />
            </group>
          ))}
          <Box position={[0, 2.92, rect.hd + 0.04]} scale={[7.12, 0.12, 0.1]} color={artPalette.plasterCool} />
          {/* Layered sage shutters flank both classroom windows; each panel
              sits proud of the wall with a raised inner board and cream slats
              so the facade reads as a designed storybook schoolhouse. */}
          {[-2.2, 2.2].flatMap((wx) => ([-1, 1] as const).map((side) => (
            <group key={`shutter-${wx}-${side}`}>
              <Box
                position={[wx + side * 0.73, 1.9, rect.hd + 0.045]}
                scale={[0.22, 1.04, 0.09]}
                color={artPalette.leafDark}
              />
              <Box
                position={[wx + side * 0.73, 1.9, rect.hd + 0.098]}
                scale={[0.15, 0.86, 0.022]}
                color={artPalette.leaf}
              />
              {[-0.28, 0, 0.28].map((dy) => (
                <Box
                  key={dy}
                  position={[wx + side * 0.73, 1.9 + dy, rect.hd + 0.114]}
                  scale={[0.17, 0.035, 0.014]}
                  color={artPalette.plasterCool}
                />
              ))}
            </group>
          )))}
          {/* circular attic window in the front gable: each layer overlaps the
              one behind it, with offset outer faces so nothing floats or z-fights */}
          <Cylinder position={[0, 3.52, OCULUS.frame.z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.34, OCULUS.frame.depth, 0.34]} color={artPalette.timberDark} />
          <Cylinder position={[0, 3.52, OCULUS.glass.z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.25, OCULUS.glass.depth, 0.25]} color={artPalette.glass} />
          <Box position={[0, 3.52, OCULUS.horizontalBar.z]} scale={[0.5, 0.045, OCULUS.horizontalBar.depth]} color={artPalette.cream} />
          <Box position={[0, 3.52, OCULUS.verticalBar.z]} scale={[0.045, 0.5, OCULUS.verticalBar.depth]} color={artPalette.cream} />

          {/* two roof planes pitched from the gable slopes, with a ridge cap
              running front-to-back and real eaves over the side walls */}
          {schoolRoofSlabs().map((slab) => (
            <Box
              key={slab.side}
              position={slab.position}
              rotation={[0, 0, slab.rotationZ]}
              scale={slab.size}
              color={artPalette.roof}
            />
          ))}
          <Box
            position={[0, schoolRoofTopY(0) + 0.02, 0]}
            scale={[0.34, 0.18, (SCHOOL_ROOF.halfDepth + SCHOOL_ROOF.gableOverhang) * 2 + 0.12]}
            color={artPalette.roofDark}
          />

          {/* bell tower centered on the ridge */}
          <Box position={[0, 4.3, -1]} scale={[1.55, 2.1, 1.55]} color={artPalette.plasterWarm} />
          <Box position={[0, 4.7, -0.2]} scale={[0.72, 1.05, 0.12]} color={artPalette.ink} />
          <Cylinder position={[0, 4.33, -0.13]} scale={[0.18, 0.16, 0.18]} color={artPalette.sun} />
          <Cone position={[0, 5.8, -1]} rotation={[0, Math.PI / 4, 0]} scale={[1.2, 0.95, 1.2]} color={artPalette.roof} />
          <Cylinder position={[0, 6.38, -1]} scale={[0.05, 0.22, 0.05]} color={artPalette.ink} />
          <Cylinder position={[-2.9, schoolRoofTopY(2.9) + 0.805, -1.5]} scale={[0.05, 1.85, 0.05]} color={artPalette.timberDark} />
          <Box position={[-2.55, schoolRoofTopY(2.9) + 1.53, -1.5]} scale={[0.68, 0.38, 0.04]} color={artPalette.sun} />
          <Sphere position={[-2.9, schoolRoofTopY(2.9) + 1.74, -1.5]} scale={[0.09, 0.09, 0.09]} color={artPalette.leaf} />

        </>
      )}
    </Merged>
    <Gable halfWidth={3.5} wallTop={3.05} ridgeY={4.51} halfDepth={2.5} />
    <LandmarkSign zone="school" position={[0, 2.55, 2.645]} width={1.3} height={0.41} />
    </>
  )
}
