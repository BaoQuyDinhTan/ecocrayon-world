import { Shape } from 'three'
import { artPalette } from '../../../theme'

/** Closed triangular gable ends under the school roof. */
export function Gable({ halfWidth, wallTop, ridgeY, halfDepth }: {
  halfWidth: number
  wallTop: number
  ridgeY: number
  halfDepth: number
}) {
  const shape = new Shape()
  shape.moveTo(-halfWidth, wallTop)
  shape.lineTo(halfWidth, wallTop)
  shape.lineTo(0, ridgeY)
  shape.closePath()
  const thickness = 0.12
  return (
    <>
      <mesh position={[0, 0, halfDepth - thickness]} castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: thickness, bevelEnabled: false }]} />
        <meshStandardMaterial color={artPalette.plaster} roughness={0.95} metalness={0} />
      </mesh>
      <mesh position={[0, 0, -halfDepth]} castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: thickness, bevelEnabled: false }]} />
        <meshStandardMaterial color={artPalette.plaster} roughness={0.95} metalness={0} />
      </mesh>
    </>
  )
}
