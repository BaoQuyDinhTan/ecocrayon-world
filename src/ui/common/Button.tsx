import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & { variant?: 'accent' | 'plain' }

export function Button({ variant = 'accent', type = 'button', ...props }: Props) {
  return <button {...props} type={type} data-variant={variant} />
}
