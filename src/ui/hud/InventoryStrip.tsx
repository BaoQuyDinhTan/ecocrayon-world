import { COPY } from '../../game/data/copy.vi'
import { useGame } from '../../game/store'
import type { SaveState } from '../../game/types'
import { NotebookIcon } from '../common/NotebookIcon'

const items = [
  { count: 'seeds', label: 'item.seeds', icon: 'seed' },
  { count: 'carrots', label: 'item.carrot', icon: 'carrot' },
  { count: 'crayonBoxes', label: 'item.crayonbox', icon: 'crayon' },
] as const

export function formatItems(state: SaveState): { seeds: string; carrot: string; box: string } {
  const { seeds, carrots, crayonBoxes } = state.inventory
  return {
    seeds: `${COPY['item.seeds']} ${seeds}`,
    carrot: `${COPY['item.carrot']} ${carrots}`,
    box: `${COPY['item.crayonbox']} ${crayonBoxes}`,
  }
}

export function InventoryStrip({ className, variant = 'hud' }: { className?: string; variant?: 'hud' | 'slots' }) {
  const inventory = useGame((store) => store.state.inventory)
  return (
    <ul className={className} aria-label={COPY['hud.inventory']}>
      {items.map(({ count, label, icon }) => (
        <li className={variant === 'slots' ? 'bag-slot' : 'notebook-item'} key={count} data-held={inventory[count] > 0}>
          <NotebookIcon name={icon} />
          {variant === 'slots'
            ? <><span>{COPY[label]}</span>{' '}<strong>{inventory[count]}</strong></>
            : <span>{COPY[label]} <strong>{inventory[count]}</strong></span>}
        </li>
      ))}
    </ul>
  )
}
