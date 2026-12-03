import { DataTable, type Column } from '../ui/table';
import { StatusChip } from '../ui/StatusChip';
import { formatShortDate } from '../../lib/format';
import type { Delivery } from '../../types/delivery';

// Address and PIN code are less important: hidden below 1024px (Figma W3 at 768).
const hideOnTablet = 'hidden lg:table-cell';

// Each column: title + which Delivery field to show.
// TypeScript checks every `d.something` is a real Delivery field.
const columns: Column<Delivery>[] = [
  { id: 'order', header: 'Order', cell: (d) => d.orderNumber },
  { id: 'customer', header: 'Customer', cell: (d) => d.customer },
  {
    id: 'address',
    header: 'Address',
    cell: (d) => d.address,
    className: hideOnTablet,
  },
  {
    id: 'pin',
    header: 'PIN code',
    cell: (d) => d.pinCode,
    className: hideOnTablet,
  },
  {
    id: 'quantity',
    header: (
      <>
        <span className='lg:hidden'>Qty</span>
        <span className='hidden lg:inline'>Quantity</span>
      </>
    ),
    cell: (d) => d.quantity,
  },
  {
    id: 'date',
    header: (
      <>
        <span className='lg:hidden'>Date</span>
        <span className='hidden lg:inline'>Scheduled</span>
      </>
    ),
    cell: (d) => formatShortDate(d.scheduledDate),
    className: 'whitespace-nowrap',
  },
  {
    id: 'status',
    header: 'Status',
    cell: (d) => <StatusChip status={d.status} />,
  },
];

export function DeliveryTable({ deliveries }: { deliveries: Delivery[] }) {
  return <DataTable columns={columns} rows={deliveries} rowKey={(d) => d.id} />;
}
