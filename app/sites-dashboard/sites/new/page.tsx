import { CreateSiteForm } from '@/components/sites-dashboard/create-site-form';
import { listOrgOptions } from '@/lib/sites-product/list-orgs';

export default function NewSitePage() {
  const orgs = listOrgOptions();
  const serveri = orgs.find((o) => o.slug === 'serveri')?.slug;

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Create site</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Seeds pages and blocks in Convex from Haalarikone org data (Serveri-style IA).
        </p>
      </div>
      <CreateSiteForm orgs={orgs} defaultOrgSlug={serveri} />
    </div>
  );
}
