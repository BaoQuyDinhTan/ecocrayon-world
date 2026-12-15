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
        // Rises from the timber dado to the course underside. It stays proud
        // of both shell faces and the dado face, so no planes coincide.
        position: [side * (rect.hw - 0.11), 2.1175, -rect.hd],
        scale: [0.26, 2.325, 0.14],
        color: artPalette.plasterWarm,
      },
      {
        id: `bracket-${side}`,
        // Capital directly under the course, projecting further than the shaft.
        position: [side * (rect.hw - 0.11), 3.355, -rect.hd - 0.02],
        scale: [0.38, 0.15, 0.2],
        color: artPalette.timberDark,
      },
    ]),
  ]
}
