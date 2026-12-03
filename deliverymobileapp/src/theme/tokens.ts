import { DeliveryStatus } from '@/types';

// Colors
export const colors = {
  primary: '#1D4ED8',
  onPrimary: '#FFFFFF',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  text: '#0F172A',
  textMuted: '#475569',
  border: '#64748B',
  divider: '#E2E8F0',
  error: { bg: '#FEE2E2', text: '#991B1B' },
  offlineBg: '#334155',
  disabledText: '#64748B',
  success: '#166534',
} as const;

// Icons for each status live in components/StatusChip.tsx
export const statusStyles: Record<
  DeliveryStatus,
  { bg: string; text: string }
> = {
  Pending: { bg: '#FEF3C7', text: '#92400E' },
  'In transit': { bg: '#DBEAFE', text: '#1E40AF' },
  Delivered: { bg: '#DCFCE7', text: '#166534' },
};

// Font family names loaded in src/app/_layout.tsx via @expo-google-fonts/inter
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
} as const;

// Typography styles (fontFamily handles weight on Android without fallback bugs)
export const text = {
  title: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: fonts.semiBold,
  },
  heading: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: fonts.semiBold,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.regular,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.medium,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: fonts.regular,
  },
} as const;

export type TextVariant = keyof typeof text;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  xs: 4,
  sm: 6,
  md: 8,
  card: 12,
  lg: 16,
  full: 999,
} as const;

export const minTouch = 48;
