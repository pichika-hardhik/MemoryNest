import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg' | 'xl'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  children: ReactNode
}

const variantStyles: Record<Variant, string> = {
  primary:   'bg-[var(--mn-accent)] text-white hover:bg-[var(--mn-accent-hover)] active:scale-[0.98]',
  secondary: 'bg-[var(--mn-surface)] text-[var(--mn-text)] hover:bg-[var(--mn-surface-alt)] border border-[var(--mn-border)]',
  ghost:     'bg-transparent text-[var(--mn-text)] hover:bg-[var(--mn-surface)] active:bg-[var(--mn-surface-alt)]',
  danger:    'bg-[var(--mn-error)] text-white hover:opacity-90',
  outline:   'bg-transparent border-2 border-[var(--mn-accent)] text-[var(--mn-accent)] hover:bg-[var(--mn-accent)] hover:text-white',
}

const sizeStyles: Record<Size, string> = {
  sm:  'px-3 py-1.5 text-sm rounded-[var(--mn-radius-sm)] gap-1.5 min-h-[36px]',
  md:  'px-5 py-2.5 text-base rounded-[var(--mn-radius)] gap-2 min-h-[44px]',
  lg:  'px-7 py-3.5 text-lg rounded-[var(--mn-radius-lg)] gap-2.5 min-h-[52px]',
  xl:  'px-8 py-4 text-xl rounded-[var(--mn-radius-lg)] gap-3 min-h-[60px]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-accent)]',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <Spinner size={size === 'sm' ? 14 : 18} />
          {children}
        </span>
      ) : (
        <>
          {leftIcon}
          {children}
          {rightIcon}
        </>
      )}
    </button>
  )
}

function Spinner({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="animate-spin"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3" />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
