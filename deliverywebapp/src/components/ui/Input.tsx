import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string; // red message under the field
  invalid?: boolean; // red border only (login error banner)
}

export function Input({
  label,
  error,
  invalid,
  className,
  ...props
}: InputProps) {
  const id = useId();
  const hasError = Boolean(error) || invalid;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className='font-medium'>
        {label}
      </label>
      <input
        id={id}
        aria-invalid={hasError}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'h-12 rounded-lg border bg-surface px-3 placeholder:text-muted',
          hasError ? 'border-error border-2' : 'border-border',
        )}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className='text-xs text-error'>
          {error}
        </p>
      ) : null}
    </div>
  );
}
