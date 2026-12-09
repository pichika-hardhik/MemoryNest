import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AppLayoutProps {
  sidebar?: ReactNode
  topBar?: ReactNode
  bottomNav?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Shared shell for both Patient and Caregiver experiences.
 * - Caregiver: sidebar on desktop, bottom nav on mobile
 * - Patient: top bar (no sidebar) on desktop & mobile, bottom nav on mobile
 */
export function AppLayout({ sidebar, topBar, bottomNav, children, className }: AppLayoutProps) {
  return (
    <div className={cn('flex min-h-dvh bg-[var(--mn-bg)]', className)}>
      {sidebar}

      <div className="flex flex-1 flex-col min-w-0">
        {topBar}

        <main
          className={cn(
            'flex-1 min-w-0',
            bottomNav && 'pb-[var(--mn-bottomnav-h)] md:pb-6',
          )}
        >
          {children}
        </main>
      </div>

      {bottomNav && <div className="md:hidden">{bottomNav}</div>}
    </div>
  )
}

/** Page-level wrapper with consistent padding and max-width */
export function PageContainer({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mx-auto w-full max-w-3xl px-4 py-6 md:px-6 md:py-8', className)}>
      {children}
    </div>
  )
}

/** Page header with title and optional action */
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--mn-text)]">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--mn-text-muted)]">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}
