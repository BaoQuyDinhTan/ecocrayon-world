import { Instance, Instances } from '@react-three/drei'
import { useMemo } from 'react'
import { artPalette } from '../../../theme'
import { materials } from '../../art/materials'
import { TREE_SPOTS } from '../../worldLayout'
import { DECOR, treeVariant, type TreeVariant } from '../decor'
import {
  getBroadleafCanopyGeometry,
  getBushGeometry,
  getPineCanopyGeometry,
  getPoplarCanopyGeometry,
} from './canopyGeometry'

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
  const broadleafCanopy = useMemo(getBroadleafCanopyGeometry, [])
  const pineCanopy = useMemo(getPineCanopyGeometry, [])
  const poplarCanopy = useMemo(getPoplarCanopyGeometry, [])
  const bushCanopy = useMemo(getBushGeometry, [])

  return (
    <group>
      <Instances limit={trees.length} range={trees.length} castShadow receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[0.13, 0.22, 1.25, 7]} />
        <meshStandardMaterial {...materials.timber} />
        {trees.map((tree) => (
          <Instance key={tree.index} position={[tree.x, 0.62 * tree.s, tree.z]} scale={[tree.s, tree.s, tree.s]} />
        ))}
      </Instances>

      <Instances limit={broadleaf.length} range={broadleaf.length} castShadow receiveShadow frustumCulled={false}>
        <primitive object={broadleafCanopy} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" vertexColors roughness={1} metalness={0} />
        {broadleaf.map((tree) => (
          <Instance
            key={tree.index}
            position={[tree.x, 0, tree.z]}
            rotation={[0, (tree.index * 1.37) % (Math.PI * 2), 0]}
            scale={[tree.s, tree.s, tree.s]}
            color={[artPalette.leafLight, artPalette.leaf, artPalette.leafLight, artPalette.leafDark][Math.floor(tree.index / 3) % 4]}
          />
        ))}
      </Instances>

      <Instances limit={pines.length} range={pines.length} castShadow receiveShadow frustumCulled={false}>
        <primitive object={pineCanopy} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" vertexColors roughness={1} metalness={0} />
        {pines.map((tree) => (
          <Instance
            key={tree.index}
            position={[tree.x, 0, tree.z]}
            rotation={[0, (tree.index * 0.93) % (Math.PI * 2), 0]}
            scale={[tree.s, tree.s, tree.s]}
            color={[artPalette.leaf, artPalette.leafDark, artPalette.leaf, artPalette.leafLight][Math.floor(tree.index / 3) % 4]}
          />
        ))}
      </Instances>

      <Instances limit={poplars.length} range={poplars.length} castShadow receiveShadow frustumCulled={false}>
        <primitive object={poplarCanopy} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" vertexColors roughness={1} metalness={0} />
        {poplars.map((tree) => (
          <Instance
            key={tree.index}
            position={[tree.x, 0, tree.z]}
            rotation={[0, (tree.index * 1.71) % (Math.PI * 2), 0]}
            scale={[tree.s, tree.s, tree.s]}
            color={[artPalette.leaf, artPalette.leafDark, artPalette.leafLight][Math.floor(tree.index / 3) % 3]}
          />
        ))}
      </Instances>

      <Instances limit={DECOR.bushes.length} range={DECOR.bushes.length} castShadow receiveShadow frustumCulled={false}>
        <primitive object={bushCanopy} attach="geometry" />
        <meshStandardMaterial color="#FFFFFF" vertexColors roughness={1} metalness={0} />
        {DECOR.bushes.map((bush, index) => (
          <Instance
            key={index}
            position={[bush.x, 0, bush.z]}
            rotation={[0, (index * 1.19) % (Math.PI * 2), 0]}
            scale={[bush.s, bush.s, bush.s]}
            color={index % 3 === 0 ? artPalette.leaf : index % 3 === 1 ? artPalette.leafLight : artPalette.leafDark}
          />
        ))}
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
