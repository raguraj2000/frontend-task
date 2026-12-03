import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline'
  loading?: boolean
}

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-pressed',
  outline: 'border border-primary bg-surface text-primary hover:bg-background',
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        'inline-flex h-12 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        isDisabled
          ? 'cursor-not-allowed bg-divider text-disabled-text' // Figma: grey "Previous" / "Signing in…"
          : variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
