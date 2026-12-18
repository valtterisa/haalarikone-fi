import { describe, expect, it } from 'vitest';
import {
  eventDateParts,
  formatEventDateTime,
  formatNewsDate,
  isPastEvent,
} from '@haalarikone/sites-shared';

describe('formatEventDateTime', () => {
  it('omits seconds in Finnish', () => {
    const formatted = formatEventDateTime('2026-09-01T14:00:00Z', 'fi');
    expect(formatted).not.toMatch(/:\d{2}:\d{2}/);
    expect(formatted).toContain('klo');
    expect(formatted).toMatch(/1\.9\.2026|1\.09\.2026/);
  });

  it('formats Swedish with kl.', () => {
    const formatted = formatEventDateTime('2026-09-01T14:00:00Z', 'sv');
    expect(formatted).toContain('kl.');
  });
});

describe('formatNewsDate', () => {
  it('uses long month name', () => {
    const formatted = formatNewsDate('2026-03-12', 'fi');
    expect(formatted.toLowerCase()).toMatch(/maaliskuu/);
  });
});

describe('eventDateParts', () => {
  it('returns Helsinki day and short month without trailing dots', () => {
    // 22:30 UTC on 31 Jan is already 1 Feb in Helsinki.
    expect(eventDateParts('2027-01-31T22:30:00Z', 'fi')).toEqual({ day: '1', month: 'helmi' });
    expect(eventDateParts('2027-09-04T13:00:00Z', 'sv').month).toBe('sep');
    expect(eventDateParts('2027-05-04T13:00:00Z', 'en').month).toBe('May');
  });

  it('handles invalid input', () => {
    expect(eventDateParts('not a date', 'fi')).toEqual({ day: '–', month: '' });
  });
});

describe('isPastEvent', () => {
  it('compares against the given time', () => {
    const now = new Date('2027-01-01T00:00:00Z');
    expect(isPastEvent('2026-12-31T23:00:00Z', now)).toBe(true);
    expect(isPastEvent('2027-01-02T00:00:00Z', now)).toBe(false);
  });
});
