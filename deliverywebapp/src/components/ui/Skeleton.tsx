import { cn } from '../../lib/cn'
import { Card } from './Card'

// One grey pulsing bar
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('h-6 animate-pulse rounded-md bg-divider', className)}
    />
  )
}

// W5: loading panel with grey rows
export function TableSkeleton({ rows = 7 }: { rows?: number }) {
  return (
    <Card
      role="status"
      aria-label="Loading deliveries"
      className="flex flex-col gap-3 px-6 py-8 md:px-14"
    >
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} />
      ))}
    </Card>
  )
}
