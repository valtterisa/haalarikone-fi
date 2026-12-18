'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import type { OrgOption } from '@/lib/sites-product/list-orgs';

export function CreateSiteForm({
  orgs,
  defaultOrgSlug,
}: {
  orgs: OrgOption[];
  defaultOrgSlug?: string;
}) {
  const router = useRouter();
  const createSite = useMutation(api.sites.mutations.createSite);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4 rounded-2xl border border-border bg-card p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError(null);
        const form = new FormData(event.currentTarget);
        const orgSlug = String(form.get('orgSlug'));
        const subdomain = String(form.get('subdomain'));
        try {
          const seedRes = await fetch(
            `/api/sites/seed-content?orgSlug=${encodeURIComponent(orgSlug)}&subdomain=${encodeURIComponent(subdomain)}`,
          );
          if (!seedRes.ok) throw new Error('SEED_FAILED');
          const content = await seedRes.json();
          const siteId = await createSite({
            orgSlug,
            subdomain,
            contentJson: JSON.stringify(content),
          });
          router.push(`/sites-dashboard/sites/${siteId}`);
        } catch {
          setError('Could not create site. Is the subdomain taken?');
        } finally {
          setPending(false);
        }
      }}
    >
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <label className="block text-sm">
        Organization
        <select
          name="orgSlug"
          defaultValue={defaultOrgSlug ?? orgs[0]?.slug}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
          required
        >
          {orgs.map((org) => (
            <option key={org.slug} value={org.slug}>
              {org.name} · {org.school}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Subdomain
        <input
          name="subdomain"
          defaultValue={defaultOrgSlug ?? 'my-org'}
          pattern="[a-z0-9-]+"
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
          required
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Preview at /sites-preview/&lt;subdomain&gt;/ after build.
        </span>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-green py-2.5 font-semibold text-white disabled:opacity-60"
      >
        Create and open editor
      </button>
    </form>
  );
}
