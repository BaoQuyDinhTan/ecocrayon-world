import { Merged } from '@react-three/drei'
import { useGame } from '../../../game/store'
import { isUnlocked } from '../../../game/world'
import { artPalette } from '../../../theme'
import {
  GARDEN_ARCH_BOX,
  GARDEN_FENCE,
  GARDEN_GATE_BAR,
  GARDEN_GATE_SIGN_BOX,
  GARDEN_GATE_SIGN_DOT,
  GARDEN_GATE_SIGN_STEM,
  GARDEN_GATE_TRIM_BOXES,
  GARDEN_POST_BOXES,
  GARDEN_POST_CAP_BOXES,
  GARDEN_RAIL_BOXES,
  HERO_FOOTPRINTS,
  type LayoutBox,
} from '../../worldLayout'
import { GARDEN_BED_LOCAL, GARDEN_CAN_LOCAL } from '../gardenPoints'
import { MERGED_MESHES, type Part } from './shared'

const gardenRect = HERO_FOOTPRINTS.garden

function toLocal({ position: [x, y, z] }: LayoutBox): [number, number, number] {
  return [x - gardenRect.x, y, z - gardenRect.z]
}

function GardenRail({ Box, box, color }: {
  Box: Part
  box: LayoutBox
  color: string
}) {
  return <Box position={toLocal(box)} scale={box.size} color={color} />
}

export function Garden() {
  const gardenUnlocked = useGame((store) => isUnlocked(store.state, 'garden'))
  const beds: Array<[number, number]> = [
    [GARDEN_BED_LOCAL.x, GARDEN_BED_LOCAL.z],
    [1.8, 1.8],
    [3, 0],
  ]

  return (
    <Merged meshes={MERGED_MESHES} castShadow receiveShadow>
      {(Box, Cylinder, Cone, Sphere) => (
        <>
          {GARDEN_RAIL_BOXES.map((box, index) => (
            <GardenRail key={index} Box={Box} box={box} color={artPalette.cream} />
          ))}
          {GARDEN_POST_BOXES.map((box, index) => (
            <GardenRail key={`post-${index}`} Box={Box} box={box} color={artPalette.timber} />
          ))}
          {GARDEN_POST_CAP_BOXES.map((box, index) => (
            <GardenRail key={`cap-${index}`} Box={Box} box={box} color={artPalette.leaf} />
          ))}
          <GardenRail Box={Box} box={GARDEN_ARCH_BOX} color={artPalette.leaf} />

          {/* pickets give the collider rails a readable fence silhouette */}
          {GARDEN_FENCE.flatMap((rail, railIndex) => {
            const alongX = rail.hw > rail.hd
            const count = alongX ? Math.floor((rail.hw * 2) / 0.45) : Math.floor((rail.hd * 2) / 0.45)
            return Array.from({ length: count }, (_, picket) => {
              const offset = -((count - 1) * 0.45) / 2 + picket * 0.45
              return (
                <Box
                  key={`picket-${railIndex}-${picket}`}
                  position={[
                    rail.x - gardenRect.x + (alongX ? offset : 0),
                    0.54,
                    rail.z - gardenRect.z + (alongX ? 0 : offset),
                  ]}
                  scale={[0.12, 1.08, 0.12]}
                  color={picket % 2 === 0 ? artPalette.cream : artPalette.plaster}
                />
              )
            })
          })}

          {beds.map(([x, z], index) => (
            <group key={index}>
              <Box position={[x, 0.28, z]} scale={[1.95, 0.5, 1.05]} color={artPalette.soil} />
              <Box position={[x, 0.54, z]} scale={[1.82, 0.08, 0.94]} color={artPalette.soilLight} />
              <Box position={[x, 0.55, z - 0.57]} scale={[2.12, 0.16, 0.16]} color={artPalette.timber} />
              <Box position={[x, 0.55, z + 0.57]} scale={[2.12, 0.16, 0.16]} color={artPalette.timberLight} />
              <Box position={[x - 1.02, 0.55, z]} scale={[0.16, 0.16, 1.18]} color={artPalette.timber} />
              <Box position={[x + 1.02, 0.55, z]} scale={[0.16, 0.16, 1.18]} color={artPalette.timberLight} />
              {[[-1.02, -0.57], [-1.02, 0.57], [1.02, -0.57], [1.02, 0.57]].map(([cx, cz], corner) => (
                <Box
                  key={corner}
                  position={[x + (cx ?? 0), 0.32, z + (cz ?? 0)]}
                  scale={[0.18, 0.64, 0.18]}
                  color={artPalette.timberDark}
                />
              ))}
              {index > 0 && (
                <>
                  {[-0.42, -0.14, 0.14, 0.42].map((offset, leafIndex) => (
                    <group key={offset}>
                      <Cylinder
                        position={[x + offset, 0.76, z + (leafIndex % 2 === 0 ? 0.14 : -0.12)]}
                        scale={[0.025, 0.42, 0.025]}
                        color={artPalette.leafDark}
                      />
                      <Sphere
                        position={[x + offset - 0.1, 0.94, z + (leafIndex % 2 === 0 ? 0.16 : -0.1)]}
                        scale={[0.2, 0.1, 0.14]}
                        color={leafIndex % 2 === 0 ? artPalette.leaf : artPalette.leafLight}
                      />
                    </group>
                  ))}
                  {index === 1 && (
                    <Cone position={[x - 0.28, 0.64, z]} rotation={[Math.PI, 0, 0]} scale={[0.12, 0.22, 0.12]} color={artPalette.carrot} />
                  )}
                </>
              )}
            </group>
          ))}

          {/* trellis and vines behind the working bed */}
          {[-1.5, 0, 1.5].map((offset) => (
            <Box key={offset} position={[3.65, 1.18, offset]} scale={[0.1, 2.36, 0.1]} color={artPalette.timber} />
          ))}
          <Box position={[3.65, 2.3, 0]} scale={[0.1, 0.1, 3.3]} color={artPalette.timberLight} />
          {[-1.2, -0.4, 0.4, 1.2].map((offset, index) => (
            <Sphere
              key={offset}
              position={[3.58, 1.45 + (index % 2) * 0.55, offset]}
              scale={[0.13, 0.32, 0.13]}
              color={index % 2 === 0 ? artPalette.leaf : artPalette.leafLight}
            />
          ))}

          {/* a sand route and stepping stones make the inside of the plot legible */}
          <Box position={[-1.55, 0.022, -2.35]} scale={[5.1, 0.012, 1.05]} color={artPalette.pathLight} />
          {[-3.5, -2.3, -1.1].map((x, index) => (
            <Box
              key={x}
              position={[x, 0.032, -2.35]}
              rotation={[0, index * 0.25, 0]}
              scale={[0.5, 0.012, 0.34]}
              color={artPalette.stoneLight}
            />
          ))}

          {/* watering can: body, lid, spout and handle */}
          <group position={[GARDEN_CAN_LOCAL.x, 0, GARDEN_CAN_LOCAL.z]}>
            <Cylinder position={[0, 0.3, 0]} scale={[0.3, 0.56, 0.3]} color={artPalette.water} />
            <Cylinder position={[0, 0.62, 0]} scale={[0.33, 0.1, 0.33]} color={artPalette.waterDeep} />
            <Cylinder position={[-0.36, 0.48, 0]} rotation={[0, 0, 0.8]} scale={[0.05, 0.55, 0.05]} color={artPalette.water} />
            <Box position={[0, 0.52, 0.3]} scale={[0.18, 0.32, 0.06]} color={artPalette.waterDeep} />
          </group>

          {/* seed packets and a small garden bench */}
          <Box position={[-2.4, 0.25, 1.9]} scale={[1.4, 0.5, 0.5]} color={artPalette.timber} />
          {[-0.4, 0, 0.4].map((offset, index) => (
            <Box
              key={offset}
              position={[-2.4 + offset, 0.58, 1.9]}
              rotation={[0, index * 0.3, 0.1]}
              scale={[0.28, 0.36, 0.06]}
              color={[artPalette.flowerYellow, artPalette.leaf, artPalette.carrot][index] ?? artPalette.carrot}
            />
          ))}

          {!gardenUnlocked && (
            <>
              <Box
                position={[GARDEN_GATE_BAR.x - gardenRect.x, 0.8, GARDEN_GATE_BAR.z - gardenRect.z]}
                scale={[GARDEN_GATE_BAR.hw * 2, 1.5, GARDEN_GATE_BAR.hd * 2]}
                color={artPalette.carrot}
              />
              {GARDEN_GATE_TRIM_BOXES.map((box, index) => (
                <GardenRail key={`gate-trim-${index}`} Box={Box} box={box} color={artPalette.ink} />
              ))}
              <GardenRail Box={Box} box={GARDEN_GATE_SIGN_BOX} color={artPalette.cream} />
              <GardenRail Box={Box} box={GARDEN_GATE_SIGN_STEM} color={artPalette.ink} />
              <Sphere
                position={toLocal(GARDEN_GATE_SIGN_DOT)}
                scale={[GARDEN_GATE_SIGN_DOT.size[0] / 2, GARDEN_GATE_SIGN_DOT.size[1] / 2, GARDEN_GATE_SIGN_DOT.size[2] / 2]}
                color={artPalette.ink}
              />
            </>
          )}

          {/* gate sign on a post beside the open entrance */}
          <Box position={[-4.05, 1.05, -3]} scale={[0.08, 1.4, 0.08]} color={artPalette.timberDark} />
          <Box position={[-4.02, 1.6, -3]} scale={[0.1, 0.62, 0.95]} color={artPalette.cream} />
          <Sphere position={[-3.95, 1.62, -3]} scale={[0.15, 0.22, 0.06]} color={artPalette.leaf} />
          <Sphere position={[-3.95, 1.72, -3]} scale={[0.05, 0.08, 0.04]} color={artPalette.leafDark} />
          <Cylinder position={[-3.94, 1.38, -3]} rotation={[0, 0, Math.PI / 2]} scale={[0.035, 0.16, 0.035]} color={artPalette.timberDark} />
        </>
      )}
    </Merged>
  )
}

