import { SitesOnboarding } from '@/components/sites-dashboard/sites-onboarding';
import { listOrgOptions } from '@/lib/sites-product/list-orgs';

export default function NewSitePage() {
  const orgs = listOrgOptions();
  const serveri = orgs.find((o) => o.slug === 'serveri')?.slug;

  return <SitesOnboarding orgs={orgs} defaultOrgSlug={serveri} />;
}
