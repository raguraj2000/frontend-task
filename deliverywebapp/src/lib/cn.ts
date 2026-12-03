import { clsx, type ClassValue } from 'clsx';

// Joins class names and skips false/empty ones (uses clsx):
// cn('px-4', isActive && 'bg-primary') -> 'px-4 bg-primary'
export const cn = (...inputs: ClassValue[]) => clsx(inputs);
