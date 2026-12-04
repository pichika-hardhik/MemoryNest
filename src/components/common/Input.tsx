import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftAdornment?: ReactNode
  rightAdornment?: ReactNode
}

export function Input({
  label,
  error,
  hint,
  leftAdornment,
  rightAdornment,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--mn-text)]">
          {label}
          {!props.required && (
            <span className="ml-1 text-[var(--mn-text-muted)] font-normal">(optional)</span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {leftAdornment && (
          <span className="absolute left-3 text-[var(--mn-text-muted)] pointer-events-none">
            {leftAdornment}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            'w-full rounded-[var(--mn-radius)] border bg-[var(--mn-bg)]',
            'text-[var(--mn-text)] placeholder:text-[var(--mn-text-muted)]',
            'px-4 py-3 text-base transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-[var(--mn-accent)] focus:border-transparent',
            error
              ? 'border-[var(--mn-error)]'
              : 'border-[var(--mn-border)] hover:border-[var(--mn-text-muted)]',
            leftAdornment && 'pl-10',
            rightAdornment && 'pr-10',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            className,
          )}
          {...props}
        />
        {rightAdornment && (
          <span className="absolute right-3 text-[var(--mn-text-muted)]">
            {rightAdornment}
          </span>
        )}
      </div>

      {error && <p className="text-sm text-[var(--mn-error)]">{error}</p>}
      {hint && !error && <p className="text-sm text-[var(--mn-text-muted)]">{hint}</p>}
    </div>
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, hint, options, className, id, ...props }: SelectProps) {
  const selectId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-[var(--mn-text)]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-[var(--mn-radius)] border bg-[var(--mn-bg)]',
          'text-[var(--mn-text)] px-4 py-3 text-base transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-[var(--mn-accent)] focus:border-transparent',
          error
            ? 'border-[var(--mn-error)]'
            : 'border-[var(--mn-border)] hover:border-[var(--mn-text-muted)]',
          className,
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <p className="text-sm text-[var(--mn-error)]">{error}</p>}
      {hint && !error && <p className="text-sm text-[var(--mn-text-muted)]">{hint}</p>}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export function Textarea({ label, error, hint, className, id, ...props }: TextareaProps) {
  const textareaId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-[var(--mn-text)]">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          'w-full rounded-[var(--mn-radius)] border bg-[var(--mn-bg)]',
          'text-[var(--mn-text)] placeholder:text-[var(--mn-text-muted)]',
          'px-4 py-3 text-base transition-colors resize-y min-h-[100px]',
          'focus:outline-none focus:ring-2 focus:ring-[var(--mn-accent)] focus:border-transparent',
          error
            ? 'border-[var(--mn-error)]'
            : 'border-[var(--mn-border)] hover:border-[var(--mn-text-muted)]',
          className,
        )}
        {...props}
      />
      {error && <p className="text-sm text-[var(--mn-error)]">{error}</p>}
      {hint && !error && <p className="text-sm text-[var(--mn-text-muted)]">{hint}</p>}
    </div>
  )
}
