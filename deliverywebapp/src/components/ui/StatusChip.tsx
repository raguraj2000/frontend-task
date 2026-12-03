import { Check, Circle, Truck } from 'lucide-react'
import { cn } from '../../lib/cn'
import type { DeliveryStatus } from '../../types/delivery'

// Status is always icon + word, never colour alone
const chips = {
  Pending: { className: 'bg-pending-bg text-pending', Icon: Circle },
  'In transit': { className: 'bg-transit-bg text-transit', Icon: Truck },
  Delivered: { className: 'bg-delivered-bg text-delivered', Icon: Check },
}

export function StatusChip({ status }: { status: DeliveryStatus }) {
  const { className, Icon } = chips[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs whitespace-nowrap',
        className,
      )}
    >
      <Icon
        aria-hidden
        strokeWidth={2.5}
        className={status === 'Pending' ? 'size-2 fill-current' : 'size-3'}
      />
      {status}
    </span>
  )
}
