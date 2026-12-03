import type { ThHTMLAttributes } from 'react';
import { cn } from '../../../lib/cn';

export function TableHead({
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope='col'
      className={cn('h-11 px-4 font-normal whitespace-nowrap', className)}
      {...props}
    />
  );
}
