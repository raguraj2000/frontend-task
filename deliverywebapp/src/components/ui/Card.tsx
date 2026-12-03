import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

// White box with border and rounded corners (table, panels, mobile cards)
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-xl border border-divider bg-surface', className)}
      {...props}
    />
  )
}
