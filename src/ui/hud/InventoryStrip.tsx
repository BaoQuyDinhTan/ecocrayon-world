import { COPY } from '../../game/data/copy.vi'
import { useGame } from '../../game/store'
import type { SaveState } from '../../game/types'

export function formatItems(state: SaveState): { seeds: string; carrot: string; box: string } {
  const { seeds, carrots, crayonBoxes } = state.inventory
  return {
    seeds: `${COPY['item.seeds']} ${seeds}`,
    carrot: `${COPY['item.carrot']} ${carrots}`,
    box: `${COPY['item.crayonbox']} ${crayonBoxes}`,
  }
}

export function InventoryStrip({ className }: { className?: string }) {
  const { seeds, carrot, box } = formatItems(useGame((store) => store.state))
  return (
    <ul className={className} aria-label={COPY['hud.inventory']}>
      <li><span aria-hidden="true">🌱 </span>{seeds}</li>
      <li><span aria-hidden="true">🥕 </span>{carrot}</li>
      <li><span aria-hidden="true">🖍️ </span>{box}</li>
    </ul>
  )
}
