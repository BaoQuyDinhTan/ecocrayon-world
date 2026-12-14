import { Instance, Instances } from '@react-three/drei'
import { useMemo } from 'react'
import { artPalette } from '../../../theme'
import { materials } from '../../art/materials'
import { TREE_SPOTS } from '../../worldLayout'
import { DECOR, treeVariant, type TreeVariant } from '../decor'

interface VillageTree {
  x: number
  z: number
  s: number
  variant: TreeVariant
  index: number
}

const FLOWER_COLOURS = [
  artPalette.flowerPink,
  artPalette.flowerWhite,
  artPalette.flowerYellow,
  artPalette.flowerBlue,
] as const

function buildTrees(): VillageTree[] {
  return TREE_SPOTS.map((tree, index) => ({
    ...tree,
    index,
    variant: treeVariant(index),
  }))
}

function foliageColour(index: number): string {
  return [artPalette.leaf, artPalette.leafLight, artPalette.leafDark][index % 3]
    ?? artPalette.leaf
}

/**
 * All village vegetation in a small set of instanced draw calls. Tree spots
 * still come from the collision layout; bushes and large stones are solid and
 * clear every route and landmark, while flowers and grass stay decorative.
 */
export function Trees() {
  const trees = useMemo(buildTrees, [])
  const broadleaf = trees.filter((tree) => tree.variant === 'broadleaf')
  const pines = trees.filter((tree) => tree.variant === 'pine')
  const poplars = trees.filter((tree) => tree.variant === 'poplar')

  return (
    <group>
      <Instances limit={trees.length} range={trees.length} castShadow receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[0.14, 0.2, 1.25, 7]} />
        <meshStandardMaterial {...materials.timberDark} />
        {trees.map((tree) => (
          <Instance key={tree.index} position={[tree.x, 0.62 * tree.s, tree.z]} scale={[tree.s, tree.s, tree.s]} />
        ))}
      </Instances>

      <Instances
        limit={broadleaf.length * 4}
        range={broadleaf.length * 4}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <icosahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} flatShading />
        {broadleaf.flatMap((tree) => [
          { x: 0, y: 1.55 + (tree.index % 3) * 0.07, z: 0, sx: 1.02, sy: 1.06, sz: 1.02 },
          { x: -0.5, y: 1.27 + (tree.index % 2) * 0.05, z: 0.18, sx: 0.72, sy: 0.78, sz: 0.72 },
          { x: 0.48, y: 1.36, z: -0.12, sx: 0.68, sy: 0.74, sz: 0.68 },
          { x: 0.08, y: 1.82, z: -0.26, sx: 0.56, sy: 0.62, sz: 0.56 },
        ].map((clump, part) => (
          <Instance
            key={`${tree.index}-${part}`}
            position={[
              tree.x + clump.x * tree.s,
              clump.y * tree.s,
              tree.z + clump.z * tree.s,
            ]}
            scale={[clump.sx * tree.s, clump.sy * tree.s, clump.sz * tree.s]}
            color={foliageColour(tree.index + part)}
          />
        )))}
      </Instances>

      <Instances limit={pines.length * 3} range={pines.length * 3} castShadow receiveShadow frustumCulled={false}>
        <coneGeometry args={[0.78, 1.15, 8]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} flatShading />
        {pines.flatMap((tree) => [
          { y: 1.32, sx: 1, sy: 1, sz: 1 },
          { y: 1.95, sx: 0.78, sy: 0.9, sz: 0.78 },
          { y: 2.52, sx: 0.54, sy: 0.76, sz: 0.54 },
        ].map((tier, part) => (
          <Instance
            key={`${tree.index}-${part}`}
            position={[tree.x, tier.y * tree.s, tree.z]}
            scale={[tier.sx * tree.s, tier.sy * tree.s, tier.sz * tree.s]}
            color={part === 0 ? artPalette.leafDeep : foliageColour(tree.index + part)}
          />
        )))}
      </Instances>

      <Instances limit={poplars.length * 2} range={poplars.length * 2} castShadow receiveShadow frustumCulled={false}>
        <sphereGeometry args={[0.68, 10, 8]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {poplars.flatMap((tree) => [
          { y: 1.62, sx: 0.82, sy: 1.35, sz: 0.82 },
          { y: 2.42, sx: 0.66, sy: 1.02, sz: 0.66 },
        ].map((clump, part) => (
          <Instance
            key={`${tree.index}-${part}`}
            position={[tree.x, clump.y * tree.s, tree.z]}
            scale={[clump.sx * tree.s, clump.sy * tree.s, clump.sz * tree.s]}
            color={foliageColour(tree.index + part + 1)}
          />
        )))}
      </Instances>

      <Instances limit={DECOR.bushes.length} range={DECOR.bushes.length} castShadow receiveShadow frustumCulled={false}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} flatShading />
        {DECOR.bushes.map((bush, index) => (
          <Instance
            key={index}
            position={[bush.x, 0.32 * bush.s, bush.z]}
            scale={[bush.s, bush.s * 0.72, bush.s]}
            color={index % 2 === 0 ? artPalette.leafDark : artPalette.leaf}
          />
        ))}
      </Instances>

      <Instances limit={DECOR.flowers.length} range={DECOR.flowers.length} frustumCulled={false}>
        <cylinderGeometry args={[0.016, 0.022, 0.3, 5]} />
        <meshStandardMaterial {...materials.leafDark} />
        {DECOR.flowers.map((flower, index) => (
          <Instance
            key={index}
            position={[flower.x, 0.15 * flower.s, flower.z]}
            scale={[flower.s, flower.s, flower.s]}
          />
        ))}
      </Instances>
      <Instances limit={DECOR.flowers.length} range={DECOR.flowers.length} frustumCulled={false}>
        <sphereGeometry args={[0.085, 7, 6]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {DECOR.flowers.map((flower, index) => (
          <Instance
            key={index}
            position={[flower.x, 0.31 * flower.s, flower.z]}
            scale={[flower.s, flower.s * 0.72, flower.s]}
            color={FLOWER_COLOURS[index % FLOWER_COLOURS.length] ?? artPalette.flowerYellow}
          />
        ))}
      </Instances>

      <Instances limit={DECOR.stones.length} range={DECOR.stones.length} receiveShadow frustumCulled={false}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} metalness={0} flatShading />
        {DECOR.stones.map((stone, index) => (
          <Instance
            key={index}
            position={[stone.x, 0.09 * stone.s, stone.z]}
            rotation={[0, index * 0.7, 0]}
            scale={[0.26 * stone.s, 0.16 * stone.s, 0.2 * stone.s]}
            color={[artPalette.stone, artPalette.stoneLight, artPalette.stoneDark][index % 3]}
          />
        ))}
      </Instances>

      <Instances limit={DECOR.grass.length} range={DECOR.grass.length} frustumCulled={false}>
        <coneGeometry args={[0.09, 0.36, 5]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {DECOR.grass.map((tuft, index) => (
          <Instance
            key={index}
            position={[tuft.x, 0.16 * tuft.s, tuft.z]}
            rotation={[0, index * 0.9, (index % 3 - 1) * 0.12]}
            scale={[tuft.s * 0.8, tuft.s * 0.85, tuft.s * 0.8]}
            color={index % 2 === 0 ? artPalette.grassLight : artPalette.meadowWarm}
          />
        ))}
      </Instances>
    </group>
  )
}
