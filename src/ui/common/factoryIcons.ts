import type { FactoryStepId } from '../../game/types'
import type { NotebookIconName } from './NotebookIcon'

/** Station glyphs shared by the factory process rail and interaction prompt. */
export const FACTORY_STATION_ICONS: Record<FactoryStepId, NotebookIconName> = {
  receive: 'tray',
  wash: 'drop',
  cut: 'knife',
  dry: 'sun',
  grind: 'grind',
  mix: 'mix',
  pour: 'mould',
  pack: 'box',
}
