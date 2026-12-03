import type { HTMLAttributes } from 'react';
import { cn } from '../../../lib/cn';

export function TableRow({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn('border-b border-divider last:border-b-0', className)}
      {...props}
    />
  );
}
