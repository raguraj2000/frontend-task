import { DeliveryCard } from './DeliveryCard';
import { DeliveryTable } from './DeliveryTable';
import type { Delivery } from '../../types/delivery';

export function DeliveryList({ deliveries }: { deliveries: Delivery[] }) {
  return (
    <>
      <div className='hidden md:block'>
        <DeliveryTable deliveries={deliveries} />
      </div>

      <ul className='flex flex-col gap-2.5 md:hidden'>
        {deliveries.map((delivery) => (
          <li key={delivery.id}>
            <DeliveryCard delivery={delivery} />
          </li>
        ))}
      </ul>
    </>
  );
}
