import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDateTime } from './format';

describe('format helpers', () => {
  it('formats currency according to locale', () => {
    const value = formatCurrency(1250.5, 'pt-BR', 'BRL');
    expect(value).toContain('1.250');
  });

  it('formats date with timezone', () => {
    const value = formatDateTime('2026-02-24T21:30:00.000Z', 'en', 'America/New_York');
    expect(value.length).toBeGreaterThan(5);
  });
});
