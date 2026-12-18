import { describe, expect, it } from 'vitest';
import { getOrganizationBranding, resolveOrganizationImage } from '@/lib/org-branding';

describe('org branding', () => {
  it('returns kvantti branding with navy logo well', () => {
    const row = getOrganizationBranding('kvantti');
    expect(row?.logo).toBe('/org-logos/kvantti.png');
    expect(row?.logoBackground).toBe('#00102e');
  });

  it('falls back to university logo when org has no branding', () => {
    const resolved = resolveOrganizationImage({
      orgSlug: 'epsilon',
      universityFinnishName: 'Itä-Suomen yliopisto',
    });
    expect(resolved.src).toBe('/logos/Itä-Suomen yliopisto.jpg');
    expect(resolved.logoBackground).toBeNull();
  });

  it('uses org logo for branded slugs', () => {
    const resolved = resolveOrganizationImage({
      orgSlug: 'econova',
      universityFinnishName: 'Itä-Suomen yliopisto',
    });
    expect(resolved.src).toBe('/org-logos/econova-display.png');
  });
});
