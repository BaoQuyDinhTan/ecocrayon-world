import { Merged } from '@react-three/drei'
import { artPalette } from '../../theme'
import { MERGED_MESHES } from '../village/buildings/shared'

/** Opaque timber ceiling: closes the room to the sky and matches the camera blocker. */
export function FactoryCeiling({ width, depth }: { width: number; depth: number }) {
  return (
    <Merged meshes={MERGED_MESHES} receiveShadow>
      {(Box) => (
        <>
          <Box position={[0, 4.05, 0]} scale={[width + 0.6, 0.1, depth + 0.6]} color={artPalette.plasterCool} />
          {[-2.5, 0, 2.5].map((z) => (
            <Box key={`beam-z-${z}`} position={[0, 3.88, z]} scale={[width, 0.16, 0.24]} color={artPalette.timberDark} />
          ))}
          {[-4.6, 0, 4.6].map((x) => (
            <Box key={`beam-x-${x}`} position={[x, 3.84, 0]} scale={[0.2, 0.14, depth]} color={artPalette.timber} />
          ))}
          {[-3.6, 0, 3.6].flatMap((x) => [-2.2, 2.2].map((z) => (
            <Box
              key={`sky-${x}-${z}`}
              position={[x, 3.975, z]}
              scale={[1.5, 0.03, 1.15]}
              color={artPalette.glass}
            />
          )))}
        </>
      )}
    </Merged>
  )
}
