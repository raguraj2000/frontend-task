import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable, type Column } from './DataTable';

type Fruit = { id: string; name: string; price: number };

const columns: Column<Fruit>[] = [
  { id: 'name', header: 'Name', cell: (f) => f.name },
  {
    id: 'price',
    header: 'Price',
    cell: (f) => `₹${f.price}`,
    className: 'hidden lg:table-cell',
  },
];
const fruits: Fruit[] = [
  { id: '1', name: 'Mango', price: 40 },
  { id: '2', name: 'Banana', price: 10 },
];

describe('DataTable', () => {
  it('draws one header per column and one row per item', () => {
    render(<DataTable columns={columns} rows={fruits} rowKey={(f) => f.id} />);

    expect(
      screen.getAllByRole('columnheader').map((th) => th.textContent),
    ).toEqual(['Name', 'Price']);
    const rows = screen.getAllByRole('row').slice(1); // skip the header row
    expect(within(rows[0]).getByText('Mango')).toBeInTheDocument();
    expect(within(rows[1]).getByText('₹10')).toBeInTheDocument();
  });

  it('puts a column className on its header and its cells', () => {
    render(<DataTable columns={columns} rows={fruits} rowKey={(f) => f.id} />);

    expect(screen.getByRole('columnheader', { name: 'Price' })).toHaveClass(
      'hidden',
      'lg:table-cell',
    );
    expect(screen.getByText('₹40')).toHaveClass('hidden', 'lg:table-cell');
  });
});
