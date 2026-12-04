import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padded?: boolean
  elevated?: boolean
  surface?: 'default' | 'alt' | 'accent'
}

export function Card({
  children,
  padded = true,
  elevated = false,
  surface = 'default',
  className,
  ...props
}: CardProps) {
  const surfaces = {
    default: 'bg-[var(--mn-surface)]',
    alt:     'bg-[var(--mn-bg-alt)]',
    accent:  'bg-[var(--mn-accent)] text-white',
  }
  return (
    <div
      className={cn(
        'rounded-[var(--mn-radius-lg)] border border-[var(--mn-border)]',
        surfaces[surface],
        padded && 'p-5',
        elevated && 'shadow-[var(--mn-shadow)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
