import { Card } from '../ui/Card';
import { StatusChip } from '../ui/StatusChip';
import { formatShortDate } from '../../lib/format';
import type { Delivery } from '../../types/delivery';

export function DeliveryCard({ delivery }: { delivery: Delivery }) {
  return (
    <Card className='flex flex-col gap-1 p-3'>
      <div className='flex items-center justify-between gap-2'>
        <h3 className='text-base font-semibold'>{delivery.orderNumber}</h3>
        <StatusChip status={delivery.status} />
      </div>
      <p>{delivery.customer}</p>
      <p className='text-xs text-muted'>
        {delivery.address} · Qty {delivery.quantity} ·{' '}
        {formatShortDate(delivery.scheduledDate)}
      </p>
    </Card>
  );
}
