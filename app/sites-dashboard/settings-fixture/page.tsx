import { notFound } from 'next/navigation';
import { SiteSettingsPanel } from '@/components/sites-dashboard/site-settings-panel';

export const dynamic = 'force-dynamic';

export default function SettingsFixturePage() {
  if (process.env.PLAYWRIGHT_TEST !== '1') {
    notFound();
  }

  return (
    <SiteSettingsPanel
      backHref="/sites-dashboard/visual-fixture"
      model={{
        siteId: 'fixture',
        subdomain: 'serveri',
        orgSlug: 'serveri',
        planStatus: 'trial',
        lastPublishedAt: null,
        role: 'owner',
        verification: 'unverified',
        subdomainOrigin: 'https://serveri.haalarikone.fi',
        cnameTarget: 'sites.haalarikone.fi',
        previewUrl: 'https://pv-k3j9x2m1q8w7e6r5t4y3u2i1o0.haalarikone.fi',
      }}
    />
  );
}
