/**
 * Scene lighting: flat, bright and shadow-free, matching the storybook look.
 * A warm key from the south-east plus a cool fill keeps colours readable on
 * every wall without a shadow map pass.
 */
export function Lights() {
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[14, 20, 10]} intensity={1.15} color="#fff4d6" />
      <directionalLight position={[-12, 9, -14]} intensity={0.3} color="#dceeff" />
    </>
  )
}
