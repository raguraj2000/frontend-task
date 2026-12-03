import { Button } from './Button'
import { Card } from './Card'

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

// W6 empty ("Clear filters") and W7/W8 error ("Retry") use the same panel
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center gap-3 p-5 text-center md:p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted">{description}</p>
      {actionLabel && onAction ? (
        <Button variant="outline" className="w-40" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </Card>
  )
}
