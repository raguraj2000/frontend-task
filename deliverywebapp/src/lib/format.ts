import { format, parseISO } from 'date-fns';

export const formatShortDate = (date: string) =>
  format(parseISO(date), 'd MMM');
