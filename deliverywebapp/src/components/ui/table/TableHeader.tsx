import type { HTMLAttributes } from 'react';

export function TableHeader(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className='border-b border-divider text-muted' {...props} />;
}
