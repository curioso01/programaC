import { Currency, Language } from './types';

export const formatDateTime = (dateIso: string, locale: Language, timezone: string): string =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: timezone
  }).format(new Date(dateIso));

export const formatCurrency = (value: number, locale: Language, currency: Currency): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2
  }).format(value);
