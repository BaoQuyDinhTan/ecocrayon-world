import type { ComponentProps } from 'react'
import { useGame } from '../../game/store'
import { playSfx } from '../../lib/audio'

type Props = ComponentProps<'button'> & { variant?: 'accent' | 'plain' }

export function Button({ variant = 'accent', type = 'button', onClick, ...props }: Props) {
  return (
    <button
      {...props}
      type={type}
      data-variant={variant}
      onClick={(event) => {
        playSfx('click', useGame.getState().state.settings)
        onClick?.(event)
      }}
    />
  )
}
