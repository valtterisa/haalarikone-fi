'use client';

import Link from 'next/link';
import { Globe, CreditCard, UsersThree, ArrowLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type SiteSettingsModel = {
  siteId: string;
  subdomain: string;
  orgSlug: string;
  planStatus: string;
  lastPublishedAt?: number | null;
};

export function SiteSettingsPanel({
  model,
  backHref,
}: {
  model: SiteSettingsModel;
  backHref: string;
}) {
  const published = model.lastPublishedAt
    ? new Date(model.lastPublishedAt).toLocaleString('fi-FI')
    : 'Ei vielä julkaistu';

  return (
    <div className="mx-auto max-w-3xl space-y-8" data-testid="site-settings">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="ghost" size="sm" className="gap-1" asChild>
          <Link href={backHref}>
            <ArrowLeft className="h-4 w-4" />
            Editoriin
          </Link>
        </Button>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green">Asetukset</p>
          <h1 className="font-display text-2xl font-bold">{model.subdomain}</h1>
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-green">
          <Globe className="h-5 w-5" weight="bold" />
          <h2 className="font-display text-lg font-bold text-foreground">Domain & osoite</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Julkinen osoite preview-tilassa. Oma domain tulossa maksulliseen pakettiin.
        </p>
        <div className="mt-4 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="subdomain">Subdomain</Label>
            <SubdomainField id="subdomain" value={model.subdomain} />
          </div>
          <ReadOnlyRow
            label="Esikatselu"
            value={`https://${model.subdomain}.sites-preview.local/`}
          />
          <ReadOnlyRow label="Oma domain" value="— yhdistä myöhemmin" muted />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-green">
          <CreditCard className="h-5 w-5" weight="bold" />
          <h2 className="font-display text-lg font-bold text-foreground">Paketti</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Tila ja julkaisu-oikeudet.</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tila
            </dt>
            <dd className="mt-1 font-display text-lg font-bold capitalize">{model.planStatus}</dd>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Viimeisin julkaisu
            </dt>
            <dd className="mt-1 text-sm font-medium">{published}</dd>
          </div>
        </dl>
        {model.planStatus !== 'active' ? (
          <Button type="button" className="mt-4 bg-green hover:bg-green/90">
            Aktivoi paketti
          </Button>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-green">
          <UsersThree className="h-5 w-5" weight="bold" />
          <h2 className="font-display text-lg font-bold text-foreground">Jäsenet</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Kutsu hallituksen jäseniä muokkaamaan sivustoa (tulossa).
        </p>
        <ul className="mt-4 space-y-2">
          <li className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm">
            <span>Sinä (omistaja)</span>
            <span className="text-xs font-semibold text-muted-foreground">Admin</span>
          </li>
        </ul>
        <div className="mt-4 flex gap-2">
          <Input placeholder="kutsu@yhdistys.fi" className="max-w-xs" disabled />
          <Button type="button" variant="outline" disabled>
            Lähetä kutsu
          </Button>
        </div>
      </section>
    </div>
  );
}

function SubdomainField({ id, value }: { id: string; value: string }) {
  return (
    <div className="flex rounded-lg border border-border bg-muted/30">
      <Input id={id} defaultValue={value} className="border-0 bg-transparent" readOnly />
      <span className="flex items-center px-3 text-sm text-muted-foreground">.sites</span>
    </div>
  );
}

function ReadOnlyRow({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-1 text-sm font-medium ${muted ? 'text-muted-foreground' : ''}`}>{value}</p>
    </div>
  );
}