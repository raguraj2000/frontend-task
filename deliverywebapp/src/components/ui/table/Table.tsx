import type { TableHTMLAttributes } from 'react';
import { cn } from '../../../lib/cn';
import { Card } from '../Card';

export function Table({
  className,
  ...props
}: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <Card className='overflow-x-auto'>
      <table
        className={cn('w-full border-collapse text-left', className)}
        {...props}
      />
    </Card>
  );
}
