import { describe, expect, it } from 'vitest';
import { formatShortDate } from './format';

describe('formatShortDate', () => {
  it('shows day and short month like Figma', () => {
    expect(formatShortDate('2026-11-29')).toBe('29 Nov');
    expect(formatShortDate('2026-12-01')).toBe('1 Dec');
  });
});
