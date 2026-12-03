import type { TdHTMLAttributes } from 'react';
import { cn } from '../../../lib/cn';

export function TableCell({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('h-11 px-4', className)} {...props} />;
}
