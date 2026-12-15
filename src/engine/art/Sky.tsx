import { Instance, Instances } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, Color, type Group } from 'three'

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uSunDirection;
  varying vec3 vDirection;
  void main() {
    vec3 direction = normalize(vDirection);
    float height = clamp(direction.y, -0.12, 1.0);
    vec3 color = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, height));
    color = mix(color, uZenith, smoothstep(0.16, 0.72, height));
    float sunDot = max(dot(direction, normalize(uSunDirection)), 0.0);
    float halo = pow(sunDot, 10.0) * 0.28;
    float disc = smoothstep(0.9972, 0.9988, sunDot) * 0.95;
    color = mix(color, uSunColor, clamp(halo + disc, 0.0, 1.0));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

/** A single inverted gradient dome: clean blue zenith, pale horizon, warm sun. */
export function SkyDome() {
  const uniforms = useMemo(() => ({
    uZenith: { value: new Color('#4FB0EB') },
    uMid: { value: new Color('#86D0F3') },
    uHorizon: { value: new Color('#DDF1F8') },
    uSunColor: { value: new Color('#FFE6A6') },
    uSunDirection: { value: [0.46, 0.48, 0.75] },
  }), [])
  return (
    <mesh renderOrder={-100} frustumCulled={false}>
      <sphereGeometry args={[180, 32, 20]} />
      <shaderMaterial
        vertexShader={SKY_VERTEX}
        fragmentShader={SKY_FRAGMENT}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  )
}

interface CloudCluster {
  x: number
  y: number
  z: number
  size: number
  puffs: readonly { dx: number; dy: number; dz: number; sx: number; sy: number; sz: number }[]
}

const CLOUD_TEMPLATE = [
  { dx: 0, dy: 0, dz: 0, sx: 1.25, sy: 0.62, sz: 0.8 },
  { dx: -1.05, dy: -0.12, dz: 0.05, sx: 0.86, sy: 0.48, sz: 0.66 },
  { dx: 0.98, dy: -0.08, dz: -0.04, sx: 0.92, sy: 0.5, sz: 0.68 },
  { dx: 0.28, dy: 0.32, dz: -0.02, sx: 0.78, sy: 0.55, sz: 0.66 },
  { dx: -0.48, dy: 0.18, dz: 0.02, sx: 0.72, sy: 0.44, sz: 0.58 },
] as const

function buildClouds(): CloudCluster[] {
  const ring = [
    { azimuth: 0.2, radius: 92, y: 15, size: 3.2 },
    { azimuth: 0.75, radius: 104, y: 22, size: 4.0 },
    { azimuth: 1.25, radius: 90, y: 12, size: 2.8 },
    { azimuth: 1.85, radius: 104, y: 19, size: 3.8 },
    { azimuth: 2.4, radius: 96, y: 14, size: 3.1 },
    { azimuth: 2.95, radius: 86, y: 21, size: 3.6 },
    { azimuth: 3.45, radius: 102, y: 13, size: 3.0 },
    { azimuth: 3.95, radius: 94, y: 20, size: 4.1 },
    { azimuth: 4.45, radius: 106, y: 15, size: 3.3 },
    { azimuth: 4.95, radius: 90, y: 23, size: 3.9 },
    { azimuth: 5.45, radius: 100, y: 14, size: 3.0 },
    { azimuth: 5.95, radius: 108, y: 21, size: 4.2 },
  ]
  return ring.map(({ azimuth, radius, y, size }, clusterIndex) => ({
    x: Math.cos(azimuth) * radius,
    y,
    z: Math.sin(azimuth) * radius,
    size,
    puffs: CLOUD_TEMPLATE.map((puff, puffIndex) => {
      // Deterministic small variation keeps the repeated clusters from reading as copies.
      const variation = 1 + Math.sin((clusterIndex + 1) * 1.7 + puffIndex * 2.3) * 0.14
      return {
        dx: puff.dx * size * variation,
        dy: puff.dy * size,
        dz: puff.dz * size * variation,
        sx: puff.sx * size * variation,
        sy: puff.sy * size,
        sz: puff.sz * size,
      }
    }),
  }))
}

/**
 * Distant storybook cloud clusters: warm white volumes with a cool blue-shaded
 * underside. Two instanced draws, no shadows, no fog. Drift is disabled by
 * reduced motion.
 */
export function Clouds({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null)
  const clusters = useMemo(buildClouds, [])
  const count = clusters.reduce((total, cloud) => total + cloud.puffs.length, 0)
  useFrame((_, delta) => {
    if (!reducedMotion && group.current) group.current.rotation.y += delta * 0.0022
  })
  return (
    <group ref={group}>
      <Instances limit={count} range={count} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial color="#FFFEF8" fog={false} toneMapped={false} />
        {clusters.flatMap((cloud, cloudIndex) => cloud.puffs.map((puff, puffIndex) => (
          <Instance
            key={`white-${cloudIndex}-${puffIndex}`}
            position={[cloud.x + puff.dx, cloud.y + puff.dy, cloud.z + puff.dz]}
            scale={[puff.sx, puff.sy, puff.sz]}
          />
        )))}
      </Instances>
      <Instances limit={count} range={count} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial color="#BFDDF0" fog={false} toneMapped={false} />
        {clusters.flatMap((cloud, cloudIndex) => cloud.puffs.map((puff, puffIndex) => (
          <Instance
            key={`shade-${cloudIndex}-${puffIndex}`}
            position={[
              cloud.x + puff.dx * 0.95,
              cloud.y + puff.dy - puff.sy * 0.3,
              cloud.z + puff.dz * 0.95 - 0.25,
            ]}
            scale={[puff.sx * 0.84, puff.sy * 0.58, puff.sz * 0.82]}
          />
        )))}
      </Instances>
    </group>
  )
}
