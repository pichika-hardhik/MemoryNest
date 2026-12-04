import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'accent'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  default:  'bg-[var(--mn-surface-alt)] text-[var(--mn-text-muted)]',
  success:  'bg-[var(--mn-success-bg)] text-[var(--mn-success)]',
  warning:  'bg-[var(--mn-warning-bg)] text-[var(--mn-warning)]',
  error:    'bg-[var(--mn-error-bg)] text-[var(--mn-error)]',
  info:     'bg-[var(--mn-info-bg)] text-[var(--mn-info)]',
  accent:   'bg-[var(--mn-accent)] text-white',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
