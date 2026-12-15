/** Factory roof deck and parapet heights, aligned so trim rests on the deck. */
export const FACTORY_ROOF = {
  deckY: 4.02,
  deckHeight: 0.14,
  roofInset: 0.35,
  parapetHeight: 0.4,
  parapetThickness: 0.28,
  parapetOverhang: 0.1,
  sideInset: 0.04,
} as const

export interface FactoryRoofPart {
  id: 'front' | 'back' | 'right' | 'left'
  position: [number, number, number]
  scale: [number, number, number]
}

export function factoryRoofDeckTop(): number {
  return FACTORY_ROOF.deckY + FACTORY_ROOF.deckHeight / 2
}

export function factoryParapets(rect: { hw: number; hd: number }): readonly FactoryRoofPart[] {
  const y = factoryRoofDeckTop() + FACTORY_ROOF.parapetHeight / 2
  const thickness = FACTORY_ROOF.parapetThickness
  const overhang = FACTORY_ROOF.parapetOverhang
  const z = rect.hd + overhang
  const x = rect.hw + overhang
  return [
    {
      id: 'front',
      position: [0, y, z],
      scale: [rect.hw * 2 + thickness * 2 - 0.01, FACTORY_ROOF.parapetHeight, thickness],
    },
    {
      id: 'back',
      position: [0, y, -z],
      scale: [rect.hw * 2 + thickness * 2 - 0.01, FACTORY_ROOF.parapetHeight, thickness],
    },
    {
      id: 'right',
      position: [x, y, 0],
      scale: [thickness, FACTORY_ROOF.parapetHeight, rect.hd * 2 - FACTORY_ROOF.sideInset * 2],
    },
    {
      id: 'left',
      position: [-x, y, 0],
      scale: [thickness, FACTORY_ROOF.parapetHeight, rect.hd * 2 - FACTORY_ROOF.sideInset * 2],
    },
  ]
}
