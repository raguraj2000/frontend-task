import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('shows the range and page number', () => {
    render(
      <Pagination page={2} pageSize={10} total={500} onPageChange={vi.fn()} />,
    );

    expect(
      screen.getByText('11–20 of 500', { exact: false }),
    ).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 50')).toBeInTheDocument();
  });

  it('disables Previous on the first page', () => {
    render(
      <Pagination page={1} pageSize={10} total={500} onPageChange={vi.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('disables Next on the last page', () => {
    render(
      <Pagination page={50} pageSize={10} total={500} onPageChange={vi.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('asks for the next page when Next is clicked', async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={1}
        pageSize={10}
        total={500}
        onPageChange={onPageChange}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
