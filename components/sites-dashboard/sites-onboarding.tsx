'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from 'convex/react';
import { useMemo, useState } from 'react';
import { api } from '@/convex/_generated/api';
import type { OrgOption } from '@/lib/sites-product/list-orgs';
import { SITE_THEME_PRESETS, type SiteThemePreset } from '@haalarikone/sites-shared';
import { Button } from '@/components/ui/button';

type Step = 'org' | 'theme' | 'launch';

export function SitesOnboarding({
  orgs,
  defaultOrgSlug,
}: {
  orgs: OrgOption[];
  defaultOrgSlug?: string;
}) {
  const router = useRouter();
  const createSite = useMutation(api.sites.mutations.createSite);
  const [step, setStep] = useState<Step>('org');
  const [orgSlug, setOrgSlug] = useState(defaultOrgSlug ?? orgs[0]?.slug ?? '');
  const [preset, setPreset] = useState<SiteThemePreset>('bold');
  const [subdomain, setSubdomain] = useState(defaultOrgSlug ?? 'yhdistys');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const org = useMemo(() => orgs.find((o) => o.slug === orgSlug), [orgs, orgSlug]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">Uusi sivusto</p>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Luo yhdistyksellesi sivusto kolmessa vaiheessa
        </h1>
        <p className="text-muted-foreground">
          Valitse järjestö, tyyli ja subdomain — editori aukeaa heti.
        </p>
      </div>

      <ol className="flex justify-center gap-2 text-xs font-semibold">
        {(['org', 'theme', 'launch'] as Step[]).map((id, index) => (
          <li
            key={id}
            className={`rounded-full px-3 py-1 ${step === id ? 'bg-green text-white' : 'bg-muted text-muted-foreground'}`}
          >
            {index + 1}. {id === 'org' ? 'Järjestö' : id === 'theme' ? 'Tyyli' : 'Julkaise'}
          </li>
        ))}
      </ol>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

        {step === 'org' ? (
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Ainejärjestö / yhdistys
              <select
                className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5"
                value={orgSlug}
                onChange={(e) => {
                  setOrgSlug(e.target.value);
                  setSubdomain(e.target.value);
                }}
              >
                {orgs.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.name} · {o.school}
                  </option>
                ))}
              </select>
            </label>
            {org ? (
              <p className="rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                Haemme värit ja logo automaattisesti järjestölle <strong>{org.name}</strong>.
              </p>
            ) : null}
            <Button type="button" className="w-full" onClick={() => setStep('theme')}>
              Jatka tyyliin
            </Button>
          </div>
        ) : null}

        {step === 'theme' ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Valitse visuaalinen suunta. Voit vaihtaa myöhemmin.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(SITE_THEME_PRESETS) as SiteThemePreset[]).map((id) => {
                const card = SITE_THEME_PRESETS[id];
                const active = preset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreset(id)}
                    className={`rounded-2xl border p-4 text-left transition ${active ? 'border-green ring-2 ring-green/30' : 'border-border hover:border-green/40'}`}
                  >
                    <p className="font-display font-bold">{card.label.fi}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{card.description.fi}</p>
                    <div
                      className="mt-4 h-16 rounded-xl"
                      style={{
                        background: `linear-gradient(135deg, ${id === 'playful' ? '#fbbf24' : id === 'editorial' ? '#1e293b' : '#0f4c81'}, #65a30d)`,
                      }}
                    />
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep('org')}>
                Takaisin
              </Button>
              <Button type="button" className="flex-1" onClick={() => setStep('launch')}>
                Jatka
              </Button>
            </div>
          </div>
        ) : null}

        {step === 'launch' ? (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setPending(true);
              setError(null);
              try {
                const seedRes = await fetch(
                  `/api/sites/seed-content?orgSlug=${encodeURIComponent(orgSlug)}&subdomain=${encodeURIComponent(subdomain)}&preset=${preset}`,
                );
                if (!seedRes.ok) throw new Error('seed');
                const content = await seedRes.json();
                const siteId = await createSite({
                  orgSlug,
                  subdomain,
                  contentJson: JSON.stringify(content),
                });
                router.push(`/sites-dashboard/sites/${siteId}`);
              } catch {
                setError('Luonti epäonnistui. Onko subdomain jo käytössä?');
              } finally {
                setPending(false);
              }
            }}
          >
            <label className="block text-sm font-medium">
              Subdomain
              <input
                name="subdomain"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
                pattern="[a-z0-9-]+"
                className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5"
                required
              />
              <span className="mt-1 block text-xs text-muted-foreground">
                Esikatselu: /sites-preview/{subdomain}/
              </span>
            </label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep('theme')}>
                Takaisin
              </Button>
              <Button type="submit" className="flex-1" disabled={pending}>
                {pending ? 'Luodaan…' : 'Avaa editori'}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
