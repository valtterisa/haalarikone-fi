import { describe, expect, it } from 'vitest';
import { formatEventDateTime, formatNewsDate } from '@haalarikone/sites-shared';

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
