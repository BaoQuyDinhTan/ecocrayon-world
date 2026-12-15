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
 * Canopies use smooth normals and layered clumps so they read as soft
 * storybook foliage rather than faceted crystals.
 */
export function Trees() {
  const trees = useMemo(buildTrees, [])
  const broadleaf = trees.filter((tree) => tree.variant === 'broadleaf')
  const pines = trees.filter((tree) => tree.variant === 'pine')
  const poplars = trees.filter((tree) => tree.variant === 'poplar')

  return (
    <group>
      <Instances limit={trees.length} range={trees.length} castShadow receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[0.14, 0.22, 1.25, 8]} />
        <meshStandardMaterial {...materials.timber} />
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
        <icosahedronGeometry args={[0.92, 2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {broadleaf.flatMap((tree) => [
          { x: 0, y: 1.58 + (tree.index % 3) * 0.07, z: 0, sx: 1.03, sy: 1.05, sz: 1.03, tone: 'leaf' },
          { x: -0.5, y: 1.28 + (tree.index % 2) * 0.05, z: 0.18, sx: 0.74, sy: 0.79, sz: 0.74, tone: 'dark' },
          { x: 0.5, y: 1.36, z: -0.12, sx: 0.7, sy: 0.75, sz: 0.7, tone: 'light' },
          { x: 0.08, y: 1.86, z: -0.24, sx: 0.58, sy: 0.62, sz: 0.58, tone: 'light' },
        ].map((clump, part) => (
          <Instance
            key={`${tree.index}-${part}`}
            position={[
              tree.x + clump.x * tree.s,
              clump.y * tree.s,
              tree.z + clump.z * tree.s,
            ]}
            scale={[clump.sx * tree.s, clump.sy * tree.s, clump.sz * tree.s]}
            color={clump.tone === 'dark'
              ? '#4B9F56'
              : clump.tone === 'light'
                ? (tree.index % 2 === 0 ? artPalette.leafLight : '#93D77C')
                : foliageColour(tree.index)}
          />
        )))}
      </Instances>

      <Instances limit={pines.length * 4} range={pines.length * 4} castShadow receiveShadow frustumCulled={false}>
        <coneGeometry args={[0.82, 1.05, 10]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {pines.flatMap((tree) => [
          { y: 1.12, sx: 1, sy: 1, sz: 1, color: artPalette.leafDeep },
          { y: 1.62, sx: 0.84, sy: 0.92, sz: 0.84, color: artPalette.leafDark },
          { y: 2.08, sx: 0.66, sy: 0.82, sz: 0.66, color: artPalette.leaf },
          { y: 2.48, sx: 0.46, sy: 0.7, sz: 0.46, color: artPalette.leafLight },
        ].map((tier, part) => (
          <Instance
            key={`${tree.index}-${part}`}
            position={[tree.x, tier.y * tree.s, tree.z]}
            scale={[tier.sx * tree.s, tier.sy * tree.s, tier.sz * tree.s]}
            color={tier.color}
          />
        )))}
      </Instances>

      <Instances limit={poplars.length * 3} range={poplars.length * 3} castShadow receiveShadow frustumCulled={false}>
        <sphereGeometry args={[0.68, 12, 9]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {poplars.flatMap((tree) => [
          { y: 1.42, sx: 0.86, sy: 1.16, sz: 0.86, color: artPalette.leafDark },
          { y: 2.02, sx: 0.86, sy: 1.12, sz: 0.86, color: artPalette.leaf },
          { y: 2.54, sx: 0.62, sy: 0.94, sz: 0.62, color: artPalette.leafLight },
        ].map((clump, part) => (
          <Instance
            key={`${tree.index}-${part}`}
            position={[tree.x, clump.y * tree.s, tree.z]}
            scale={[clump.sx * tree.s, clump.sy * tree.s, clump.sz * tree.s]}
            color={clump.color}
          />
        )))}
      </Instances>

      <Instances limit={DECOR.bushes.length * 2} range={DECOR.bushes.length * 2} castShadow receiveShadow frustumCulled={false}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {DECOR.bushes.flatMap((bush, index) => [
          {
            x: bush.x,
            y: 0.34 * bush.s,
            z: bush.z,
            scale: [bush.s, bush.s * 0.76, bush.s] as [number, number, number],
            color: index % 2 === 0 ? artPalette.leaf : artPalette.leafDark,
          },
          {
            x: bush.x + 0.3 * bush.s,
            y: 0.27 * bush.s,
            z: bush.z + 0.12 * bush.s,
            scale: [bush.s * 0.64, bush.s * 0.56, bush.s * 0.64] as [number, number, number],
            color: index % 2 === 0 ? artPalette.leafLight : artPalette.leaf,
          },
        ].map((clump, part) => (
          <Instance
            key={`${index}-${part}`}
            position={[clump.x, clump.y, clump.z]}
            scale={clump.scale}
            color={clump.color}
          />
        )))}
      </Instances>

      <Instances limit={DECOR.flowers.length} range={DECOR.flowers.length} frustumCulled={false}>
        <cylinderGeometry args={[0.016, 0.022, 0.3, 5]} />
        <meshStandardMaterial {...materials.leafDark} />
        {DECOR.flowers.map((flower, index) => (
          <Instance
            key={index}
            position={[flower.x, 0.17 * flower.s, flower.z]}
            scale={[flower.s, flower.s * 1.15, flower.s]}
          />
        ))}
      </Instances>
      <Instances limit={DECOR.flowers.length} range={DECOR.flowers.length} frustumCulled={false}>
        <sphereGeometry args={[0.105, 8, 6]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {DECOR.flowers.map((flower, index) => (
          <Instance
            key={index}
            position={[flower.x, 0.35 * flower.s, flower.z]}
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
        <coneGeometry args={[0.095, 0.38, 6]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} metalness={0} />
        {DECOR.grass.map((tuft, index) => (
          <Instance
            key={index}
            position={[tuft.x, 0.17 * tuft.s, tuft.z]}
            rotation={[0, index * 0.9, (index % 3 - 1) * 0.12]}
            scale={[tuft.s * 0.8, tuft.s * 0.9, tuft.s * 0.8]}
            color={index % 2 === 0 ? artPalette.grassLight : artPalette.meadowWarm}
          />
        ))}
      </Instances>
    </group>
  )
}
