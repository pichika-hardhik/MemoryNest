import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center px-6 py-16 gap-4',
        className,
      )}
    >
      {icon && (
        <div className="text-5xl opacity-60 select-none">{icon}</div>
      )}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-[var(--mn-text)]">{title}</h3>
        {description && (
          <p className="text-sm text-[var(--mn-text-muted)] max-w-xs mx-auto">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
