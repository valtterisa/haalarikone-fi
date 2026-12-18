import { describe, expect, it } from 'vitest';
import { buildSitesInterestMailto, formatSitesPremiumPrice } from '@/lib/sites-contact';
import { SITES_CONTACT_EMAIL } from '@/lib/sites-config';

describe('buildSitesInterestMailto', () => {
  it('builds mailto with subject and body', () => {
    const href = buildSitesInterestMailto({
      subject: 'Haalarikone Sites',
      body: 'Hello',
    });
    expect(href.startsWith(`mailto:${SITES_CONTACT_EMAIL}?`)).toBe(true);
    expect(href).toContain('subject=Haalarikone+Sites');
    expect(href).toContain('body=Hello');
  });
});

describe('formatSitesPremiumPrice', () => {
  it('returns ask label when price is unset', () => {
    expect(formatSitesPremiumPrice(null, 'Kysy hintaa')).toBe('Kysy hintaa');
  });

  it('formats set price', () => {
    expect(formatSitesPremiumPrice(199, 'Kysy hintaa')).toBe('199 €');
  });
});
