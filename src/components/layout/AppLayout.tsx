import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AppLayoutProps {
  sidebar: ReactNode
  bottomNav: ReactNode
  children: ReactNode
  /** If true, renders the coral patient-view banner on mobile */
  showPatientBanner?: boolean
}

/**
 * Shared shell for both Patient and Caregiver experiences.
 * - Desktop: sidebar on the left, main content fills remaining space
 * - Mobile: full-width content, bottom nav pinned to bottom
 */
export function AppLayout({ sidebar, bottomNav, children, showPatientBanner }: AppLayoutProps) {
  return (
    <div className="flex min-h-dvh bg-[var(--mn-bg)]">
      {sidebar}

      <main
        className={cn(
          'flex-1 min-w-0',
          'pb-[var(--mn-bottomnav-h)] md:pb-0',
        )}
      >
        {children}
      </main>

      <div className="md:hidden">{bottomNav}</div>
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
