/**
 * Shared proportions for the presentational player rig. The collision capsule
 * stays independent; these values keep the head, torso, hips and articulated
 * limbs visually connected through the idle, walk and cheer poses.
 */
export const PLAYER_RIG = {
  headY: 1.21,
  hipY: 0.46,
  hipX: 0.108,
  shoulderX: 0.235,
  shoulderY: 0.915,
  elbowY: -0.176,
  kneeY: -0.188,
  thigh: { radius: 0.084, length: 0.08, centerY: -0.09 },
  shin: { radius: 0.061, length: 0.075, centerY: -0.069 },
  shoe: { radius: 0.073, length: 0.13, centerY: -0.196, z: 0.05 },
  sole: { y: -0.251, height: 0.036, width: 0.15, depth: 0.245, z: 0.065 },
  pelvis: { y: 0.49, sx: 0.198, sy: 0.105, sz: 0.158 },
  belt: { y: 0.512, height: 0.038, sx: 0.2, sz: 0.16 },
  torso: { y: 0.815, sx: 0.222, sy: 0.25, sz: 0.178 },
  hem: { y: 0.595, height: 0.13, sx: 0.205, sz: 0.168 },
  arm: {
    sleeveRadius: 0.072,
    sleeveLength: 0.06,
    sleeveCenterY: -0.065,
    forearmRadius: 0.054,
    forearmLength: 0.08,
    forearmCenterY: -0.07,
    handRadius: 0.064,
    handCenterY: -0.174,
  },
  hair: {
    shellPosition: [0, 0.01, -0.07] as const,
    shellScale: [0.248, 0.214, 0.198] as const,
  },
} as const
