import { Instance, Instances } from '@react-three/drei'
import { palette } from '../../../theme'
import { TREE_SPOTS } from '../../worldLayout'

/**
 * All village vegetation in two instanced draw calls (trunks + canopies).
 * Spots come from the world layout, so the visible trees sit exactly on the
 * circle colliders the player brushes against.
 */
export function Trees() {
  return (
    <group>
      <Instances limit={TREE_SPOTS.length} range={TREE_SPOTS.length} frustumCulled={false}>
        <cylinderGeometry args={[0.16, 0.24, 1.3, 7]} />
        <meshLambertMaterial color={palette.ink} />
        {TREE_SPOTS.map((tree, index) => (
          <Instance key={index} position={[tree.x, 0.65 * tree.s, tree.z]} scale={[tree.s, tree.s, tree.s]} />
        ))}
      </Instances>
      <Instances limit={TREE_SPOTS.length} range={TREE_SPOTS.length} frustumCulled={false}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshLambertMaterial color={palette.leaf} flatShading />
        {TREE_SPOTS.map((tree, index) => (
          <Instance
            key={index}
            position={[tree.x, 1.85 * tree.s, tree.z]}
            scale={[tree.s, tree.s * 1.15, tree.s]}
          />
        ))}
      </Instances>
    </group>
  )
}
