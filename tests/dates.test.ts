import { expect, test } from 'vitest';
import { addDays, isIsoDate, toIsoDate } from '@/lib/dates';

test('uses the local day, also just before midnight', () => {
  expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
});

test('adds days across months and years', () => {
  expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
});

test('rejects dates that do not exist', () => {
  expect(isIsoDate('2026-02-28')).toBe(true);
  expect(isIsoDate('2026-02-30')).toBe(false);
  expect(isIsoDate('28/02/2026')).toBe(false);
});
