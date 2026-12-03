import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DeliveriesPage } from './DeliveriesPage';
import { useDeliveries } from '@/hooks/useDeliveries';

vi.mock('@/hooks/useDeliveries', () => ({
  useDeliveries: vi.fn(() => ({
    data: { items: [], page: 1, limit: 10, total: 0 },
    isLoading: false,
    error: null,
    retry: () => {},
  })),
}));

// Shows the current address, so tests can read it
function CurrentUrl() {
  const location = useLocation();
  return <p data-testid='url'>{location.pathname + location.search}</p>;
}

const openPage = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <DeliveriesPage />
      <CurrentUrl />
    </MemoryRouter>,
  );

describe('DeliveriesPage filters in the URL', () => {
  beforeEach(() => vi.mocked(useDeliveries).mockClear());

  it('reads page, search and status from the link', () => {
    openPage('/?page=3&search=kurinji&status=Pending');

    expect(useDeliveries).toHaveBeenLastCalledWith({
      page: 3,
      limit: 10,
      search: 'kurinji',
      status: 'Pending',
    });
    expect(screen.getByLabelText('Search')).toHaveValue('kurinji');
    expect(screen.getByLabelText('Status')).toHaveValue('Pending');
  });

  it('ignores a wrong page or status in the link', () => {
    openPage('/?page=abc&status=Lost');

    expect(useDeliveries).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, status: '' }),
    );
  });

  it('a new status goes into the URL and starts again from page 1', async () => {
    openPage('/?page=3');

    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Delivered');

    expect(screen.getByTestId('url')).toHaveTextContent('/?status=Delivered');
  });

  it('Clear filters empties the URL', async () => {
    openPage('/?search=nobody&status=Pending');

    await userEvent.click(
      screen.getByRole('button', { name: 'Clear filters' }),
    );

    expect(screen.getByTestId('url')).toHaveTextContent(/^\/$/);
  });
});
