import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { DELIVERY_STATUSES, type DeliveryStatus } from '../../types/delivery';

interface DeliveryFiltersProps {
  search: string;
  status: DeliveryStatus | '';
  onSearchChange: (search: string) => void;
  onStatusChange: (status: DeliveryStatus | '') => void;
}

const statusOptions = [
  { value: '', label: 'All statuses' },
  ...DELIVERY_STATUSES.map((status) => ({ value: status, label: status })),
];

export function DeliveryFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: DeliveryFiltersProps) {
  return (
    <div className='flex flex-col gap-3 md:flex-row md:gap-4'>
      <Input
        label='Search'
        type='search'
        placeholder='Order number or customer'
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        className='md:w-110 lg:w-90'
      />
      <Select
        label='Status'
        options={statusOptions}
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as DeliveryStatus | '')
        }
        className='md:w-60 lg:w-50'
      />
    </div>
  );
}
