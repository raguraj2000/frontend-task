import { useSearchParams } from 'react-router';
import { AppHeader } from '@/components/AppHeader';
import { DeliveryFilters } from '@/components/deliveries/DeliveryFilters';
import { DeliveryList } from '@/components/deliveries/DeliveryList';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useDeliveries } from '@/hooks/useDeliveries';
import { useAuthStore } from '@/store/authStore';
import { DELIVERY_STATUSES, type DeliveryStatus } from '@/types/delivery';
import { useDebounce } from '@/hooks/useDebounce';

const PAGE_SIZE = 10;

export function DeliveriesPage() {
  const signOut = useAuthStore((s) => s.signOut);

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const statusParam = searchParams.get('status') as DeliveryStatus;
  const status = DELIVERY_STATUSES.includes(statusParam) ? statusParam : '';
  const pageParam = Number(searchParams.get('page'));
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const updateUrl = (changes: Record<string, string>, replace = false) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
    setSearchParams(next, { replace });
  };

  const debouncedSearch = useDebounce(search.trim());

  const { data, isLoading, error, retry } = useDeliveries({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch,
    status,
  });

  const changeSearch = (value: string) =>
    updateUrl({ search: value, page: '' }, true);
  const changeStatus = (value: DeliveryStatus | '') =>
    updateUrl({ status: value, page: '' });
  const clearFilters = () => setSearchParams({});
  const changePage = (newPage: number) => {
    updateUrl({ page: newPage === 1 ? '' : String(newPage) });
    window.scrollTo({ top: 0 });
  };

  const total = data?.total ?? 0;
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const hasFilters = Boolean(search || status);

  return (
    <div className='min-h-screen'>
      <AppHeader onLogout={signOut} />

      <main className='flex flex-col gap-3 px-4 py-4 md:px-6 md:py-6 lg:px-8'>
        <h2 className='text-xl font-semibold'>Deliveries</h2>

        <DeliveryFilters
          search={search}
          status={status}
          onSearchChange={changeSearch}
          onStatusChange={changeStatus}
        />

        {isLoading ? (
          <TableSkeleton />
        ) : error ? (
          <EmptyState
            title='Could not load deliveries'
            description={error}
            actionLabel='Retry'
            onAction={retry}
          />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            title={
              hasFilters
                ? 'No deliveries match your search'
                : 'No deliveries yet'
            }
            description={
              hasFilters
                ? 'Change the search or status filter.'
                : 'New deliveries will show here.'
            }
            actionLabel={hasFilters ? 'Clear filters' : undefined}
            onAction={clearFilters}
          />
        ) : (
          <>
            <p className='text-xs text-muted md:hidden'>
              Showing {from}–{to} of {total}
            </p>
            <DeliveryList deliveries={data.items} />
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={total}
              onPageChange={changePage}
            />
          </>
        )}
      </main>
    </div>
  );
}
