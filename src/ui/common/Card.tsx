import type { ComponentProps } from 'react'

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return <section {...props} className={className ? `card ${className}` : 'card'} />
}
