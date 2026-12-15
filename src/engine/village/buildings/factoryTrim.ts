import { artPalette } from '../../../theme'

/** Box trim around the factory shell. Side courses abut the front/back runs. */
export interface FactoryTrimBox {
  id: string
  position: [number, number, number]
  scale: [number, number, number]
  color: string
}

export function factoryTrimBoxes(rect: { hw: number; hd: number }): readonly FactoryTrimBox[] {
  const courseY = 3.52
  const courseThickness = 0.14
  const courseInset = 0.04
  const courseOuterX = rect.hw + courseInset + courseThickness / 2
  const courseOuterZ = rect.hd + courseInset + courseThickness / 2
  return [
    // Front/back runs butt into the side runs' inner faces, while the side
    // runs span the full outer depth so the band wraps every corner cleanly
    // without overlapping or leaving a notch.
    {
      id: 'course-back',
      position: [0, courseY, -rect.hd - courseInset],
      scale: [(courseOuterX - courseThickness) * 2, 0.18, courseThickness],
      color: artPalette.plasterCool,
    },
    {
      id: 'course-front',
      position: [0, courseY, rect.hd + courseInset],
      scale: [(courseOuterX - courseThickness) * 2, 0.18, courseThickness],
      color: artPalette.plasterCool,
    },
    {
      id: 'course-right',
      position: [rect.hw + courseInset, courseY, 0],
      scale: [courseThickness, 0.18, courseOuterZ * 2],
      color: artPalette.plasterCool,
    },
    {
      id: 'course-left',
      position: [-rect.hw - courseInset, courseY, 0],
      scale: [courseThickness, 0.18, courseOuterZ * 2],
      color: artPalette.plasterCool,
    },
    ...[-1, 1].flatMap((side): FactoryTrimBox[] => [
      {
        id: `pilaster-${side}`,
        // Slightly proud of the shell's side face so the corner edge never
        // shares a coplanar plane with the wall box.
        position: [side * (rect.hw - 0.11), 2.15, -rect.hd + 0.02],
        scale: [0.26, 3.3, 0.12],
        color: artPalette.plasterWarm,
      },
      {
        id: `bracket-${side}`,
        position: [side * (rect.hw - 0.11), 3.84, -rect.hd - 0.06],
        scale: [0.34, 0.16, 0.22],
        color: artPalette.timberDark,
      },
    ]),
  ]
}
