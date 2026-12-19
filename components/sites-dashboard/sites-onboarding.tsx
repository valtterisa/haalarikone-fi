'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from 'convex/react';
import { useMemo, useState } from 'react';
import { api } from '@/convex/_generated/api';
import type { OrgOption } from '@/lib/sites-product/list-orgs';
import type { SiteDesign, SiteThemePreset } from '@haalarikone/sites-shared';
import { SiteStylePicker } from '@/components/sites-dashboard/site-style-picker';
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
  const [design, setDesign] = useState<SiteDesign>('haalari');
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
              Valitse ulkoasu ja teema. Voit vaihtaa niitä myöhemmin editorissa.
            </p>
            <SiteStylePicker
              design={design}
              preset={preset}
              overall="#65a30d"
              onChange={(next) => {
                setDesign(next.design);
                setPreset(next.preset);
              }}
            />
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
                  `/api/sites/seed-content?orgSlug=${encodeURIComponent(orgSlug)}&subdomain=${encodeURIComponent(subdomain)}&preset=${preset}&design=${design}`,
                );
                if (!seedRes.ok) throw new Error('seed');
                const content = await seedRes.json();
                const siteId = await createSite({
                  orgSlug,
                  subdomain,
                  contentJson: JSON.stringify(content),
                  acceptTerms: true,
                });
                router.push(`/sites-dashboard/sites/${siteId}`);
              } catch (e) {
                const raw = String(e);
                setError(
                  raw.includes('SUBDOMAIN_RESERVED')
                    ? 'Tämä osoite on varattu. Valitse toinen.'
                    : raw.includes('SUBDOMAIN_INVALID')
                      ? 'Käytä 2–63 pientä kirjainta, numeroa tai väliviivaa.'
                      : 'Luonti epäonnistui. Onko osoite jo käytössä?',
                );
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
                Osoite: {subdomain || 'kilta'}.haalarikone.fi
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" required className="mt-1 accent-green" name="terms" />
              <span>
                Hyväksyn{' '}
                <a
                  href="/sites-dashboard/ehdot"
                  target="_blank"
                  className="font-semibold text-green underline-offset-4 hover:underline"
                >
                  käyttöehdot
                </a>{' '}
                ja{' '}
                <a
                  href="/sites-dashboard/kasittelysopimus"
                  target="_blank"
                  className="font-semibold text-green underline-offset-4 hover:underline"
                >
                  henkilötietojen käsittelysopimuksen
                </a>{' '}
                yhdistyksen puolesta.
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
