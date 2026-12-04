import { cn } from '@/lib/utils'

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg'
  fullScreen?: boolean
  label?: string
  className?: string
}

export function Loading({ size = 'md', fullScreen = false, label, className }: LoadingProps) {
  const sizes = { sm: 24, md: 40, lg: 56 }
  const px = sizes[size]

  const spinner = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 50 50"
        fill="none"
        className="animate-spin"
        aria-hidden="true"
      >
        <circle cx="25" cy="25" r="20" stroke="var(--mn-border)" strokeWidth="4" />
        <path
          d="M25 5a20 20 0 0 1 20 20"
          stroke="var(--mn-accent)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      {label && (
        <p className="text-sm text-[var(--mn-text-muted)] animate-pulse">{label}</p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--mn-bg)]">
        {spinner}
      </div>
    )
  }
  return spinner
}

export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return <Loading size="lg" fullScreen label={label} />
}

export function SkeletonLine({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'h-4 rounded bg-[var(--mn-border)] animate-pulse',
        className,
      )}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="rounded-[var(--mn-radius-lg)] border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5 space-y-3">
      <SkeletonLine className="w-2/3 h-5" />
      <SkeletonLine className="w-full" />
      <SkeletonLine className="w-4/5" />
    </div>
  )
}
