import { notFound } from 'next/navigation';
import { SitesHomeOverviewFixture } from '@/components/sites-dashboard/sites-home-overview-fixture';

export const dynamic = 'force-dynamic';

export default function SitesOverviewFixturePage() {
  if (process.env.PLAYWRIGHT_TEST !== '1') {
    notFound();
  }

  return <SitesHomeOverviewFixture />;
}