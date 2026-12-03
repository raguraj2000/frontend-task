import { Button } from './Button';

interface PaginationProps {
  page: number; // starts at 1
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label='Pagination'
      className='flex items-center justify-center gap-3 md:justify-between'
    >
      <p className='hidden text-xs text-muted md:block'>
        <span className='hidden lg:inline'>Showing </span>
        {from}–{to} of {total}
      </p>

      <div className='flex items-center gap-3'>
        <Button
          variant='outline'
          className='w-24 md:w-28'
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>

        <p aria-live='polite' className='font-medium whitespace-nowrap'>
          <span className='md:hidden'>
            {page} / {totalPages}
          </span>
          <span className='hidden md:inline'>
            Page {page} of {totalPages}
          </span>
        </p>

        <Button
          variant='outline'
          className='w-24 md:w-28'
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
