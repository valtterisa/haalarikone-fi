'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowCounterClockwise,
  ArrowSquareOut,
  ClockCounterClockwise,
  CreditCard,
  Globe,
  UsersThree,
  Eye,
  DownloadSimple,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  SiteVerificationCard,
  type VerificationState,
} from '@/components/sites-dashboard/site-verification-card';

export type SiteVersionRow = { version: number; publishedAt: number };

export type SiteSettingsModel = {
  siteId: string;
  subdomain: string;
  orgSlug: string;
  planStatus: string;
  lastPublishedAt?: number | null;
  /** Live version number; undefined = not published / taken offline. */
  publishedVersion?: number | null;
  /** Public origin (custom domain once active, otherwise the subdomain). */
  origin?: string;
  subdomainOrigin?: string;
  cnameTarget?: string;
  customDomain?: string | null;
  customDomainStatus?: 'pending' | 'active' | 'error' | null;
  customDomainMessage?: string | null;
  versions?: SiteVersionRow[];
  /** Caller's role; account-level actions (domain, plan, delete) are owner-only. */
  role?: 'owner' | 'editor';
  verification?: VerificationState;
  /** Current draft preview link, if one is active. */
  previewUrl?: string | null;
};

export type SiteSettingsActions = {
  setCustomDomain?: (domain: string | null) => Promise<unknown>;
  restoreVersion?: (version: number) => Promise<unknown>;
  unpublish?: () => Promise<unknown>;
  activatePlan?: () => Promise<unknown>;
  requestVerification?: (input: {
    role: string;
    contactEmail: string;
    note: string;
  }) => Promise<unknown>;
  createPreviewLink?: (rotate: boolean) => Promise<{ url: string }>;
  exportSite?: () => Promise<unknown>;
  deleteSite?: (confirmSubdomain: string) => Promise<unknown>;
};

const fmt = (ts: number) =>
  new Date(ts).toLocaleString('fi-FI', { dateStyle: 'medium', timeStyle: 'short' });

const ERRORS: Record<string, string> = {
  DOMAIN_TAKEN: 'Domain on jo toisen sivuston käytössä.',
  PLAN_INACTIVE: 'Aktivoi paketti ensin.',
  NOT_FOUND: 'Versiota ei löytynyt.',
  NOT_VERIFIED: 'Sivusto pitää vahvistaa ennen julkaisua.',
  SUSPENDED: 'Sivusto on poistettu käytöstä.',
  DOMAIN_INVALID: 'Tarkista domain, esim. kilta.fi.',
  DOMAIN_RESERVED: 'Haalarikonen omia osoitteita ei voi käyttää omana domainina.',
  CONFIRM_MISMATCH: 'Vahvistus ei täsmännyt – sivustoa ei poistettu.',
};

function errorText(e: unknown) {
  const raw = e instanceof Error ? e.message : String(e);
  const key = Object.keys(ERRORS).find((k) => raw.includes(k));
  return key ? ERRORS[key] : raw.replace(/^.*Uncaught Error:\s*/, '').split('\n')[0];
}

export function SiteSettingsPanel({
  model,
  backHref,
  actions = {},
  membersSlot,
}: {
  model: SiteSettingsModel;
  backHref: string;
  actions?: SiteSettingsActions;
  /** Live member management (Convex-connected); a static placeholder otherwise. */
  membersSlot?: React.ReactNode;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [domain, setDomain] = useState(model.customDomain ?? '');

  const run = async (key: string, fn?: () => Promise<unknown>) => {
    if (!fn) return;
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const live = model.publishedVersion != null;
  const subdomainOrigin = model.subdomainOrigin ?? `https://${model.subdomain}.haalarikone.fi`;
  const origin = model.origin ?? subdomainOrigin;
  const versions = model.versions ?? [];
  const isOwner = (model.role ?? 'owner') === 'owner';
  const [previewUrl, setPreviewUrl] = useState(model.previewUrl ?? null);
  const [copied, setCopied] = useState(false);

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

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      <SiteVerificationCard
        status={model.verification ?? 'verified'}
        onRequest={actions.requestVerification}
      />

      {/* ── Address & domain ───────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <SectionTitle icon={<Globe className="h-5 w-5" weight="bold" />}>
          Osoite & domain
        </SectionTitle>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/50 p-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <span
                className={`inline-block h-2 w-2 rounded-full ${live ? 'bg-green' : 'bg-muted-foreground/50'}`}
                aria-hidden
              />
              {live ? `Julkaistu · versio ${model.publishedVersion}` : 'Ei julkaistu'}
            </p>
            <p className="mt-1 truncate font-mono text-sm font-medium">
              {origin.replace(/^https?:\/\//, '')}
            </p>
          </div>
          {live ? (
            <Button type="button" variant="outline" size="sm" className="gap-1.5" asChild>
              <a href={`${origin}/`} target="_blank" rel="noreferrer">
                Avaa sivusto <ArrowSquareOut className="h-4 w-4" />
              </a>
            </Button>
          ) : null}
        </div>

        <div className="mt-5 space-y-1.5">
          <Label htmlFor="subdomain">Ilmainen osoite</Label>
          <div className="flex rounded-lg border border-border bg-muted/30">
            <Input
              id="subdomain"
              value={model.subdomain}
              className="border-0 bg-transparent font-mono"
              readOnly
            />
            <span className="flex items-center whitespace-nowrap px-3 font-mono text-sm text-muted-foreground">
              .{subdomainOrigin.replace(/^https?:\/\/[^.]+\./, '')}
            </span>
          </div>
        </div>

        <form
          className="mt-5 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void run(
              'domain',
              () => actions.setCustomDomain?.(domain.trim() || null) ?? Promise.resolve(),
            );
          }}
        >
          <Label htmlFor="custom-domain">Oma domain</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              id="custom-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="esim. kilta.fi"
              className="max-w-xs font-mono"
              autoComplete="off"
              spellCheck={false}
            />
            <Button
              type="submit"
              variant="outline"
              disabled={busy === 'domain' || !actions.setCustomDomain || !isOwner}
            >
              {busy === 'domain' ? 'Tallennetaan…' : 'Tallenna'}
            </Button>
            {model.customDomain ? (
              <Button
                type="button"
                variant="ghost"
                disabled={busy === 'domain'}
                onClick={() => {
                  setDomain('');
                  void run('domain', () => actions.setCustomDomain?.(null) ?? Promise.resolve());
                }}
              >
                Poista
              </Button>
            ) : null}
          </div>
          {model.customDomain ? (
            <DomainStatus
              domain={model.customDomain}
              status={model.customDomainStatus ?? 'pending'}
              message={model.customDomainMessage}
              cnameTarget={model.cnameTarget ?? 'sites.haalarikone.fi'}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Ohjaa oma domain sivustolle. Sertifikaatti (https) syntyy automaattisesti.
            </p>
          )}
        </form>
      </section>

      {/* ── Versions ───────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <SectionTitle icon={<ClockCounterClockwise className="h-5 w-5" weight="bold" />}>
          Julkaisuhistoria
        </SectionTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          Jokainen julkaisu tallentuu omaksi versiokseen. Palauttaminen julkaisee vanhan version
          heti uudelleen.
        </p>
        {versions.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            Ei julkaisuja vielä. Julkaise editorista.
          </p>
        ) : (
          <ol className="mt-4 divide-y divide-border rounded-xl border border-border">
            {versions.map((v) => {
              const current = v.version === model.publishedVersion;
              return (
                <li
                  key={v.version}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono font-semibold tabular-nums">v{v.version}</span>
                    <span className="text-muted-foreground">{fmt(v.publishedAt)}</span>
                    {current ? (
                      <span className="rounded-full bg-green/15 px-2 py-0.5 text-xs font-semibold text-green">
                        Julkaistu
                      </span>
                    ) : null}
                  </span>
                  {!current ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1.5"
                      disabled={busy !== null || !actions.restoreVersion}
                      onClick={() =>
                        void run(`v${v.version}`, () => actions.restoreVersion!(v.version))
                      }
                    >
                      <ArrowCounterClockwise className="h-4 w-4" />
                      {busy === `v${v.version}` ? 'Palautetaan…' : 'Palauta'}
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
        {live ? (
          <div className="mt-4 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-red-600 hover:bg-red-500/10 hover:text-red-700"
              disabled={busy !== null || !actions.unpublish}
              onClick={() => {
                if (
                  window.confirm('Poistetaanko sivusto julkaisusta? Sisältö ja versiot säilyvät.')
                ) {
                  void run('unpublish', actions.unpublish);
                }
              }}
            >
              Poista julkaisusta
            </Button>
          </div>
        ) : null}
      </section>

      {/* ── Plan ───────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <SectionTitle icon={<CreditCard className="h-5 w-5" weight="bold" />}>Paketti</SectionTitle>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tila
            </dt>
            <dd className="mt-1 font-display text-lg font-bold">
              {model.planStatus === 'active'
                ? 'Aktiivinen'
                : model.planStatus === 'trial'
                  ? 'Kokeilu'
                  : model.planStatus}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Viimeisin julkaisu
            </dt>
            <dd className="mt-1 text-sm font-medium">
              {model.lastPublishedAt ? fmt(model.lastPublishedAt) : 'Ei vielä julkaistu'}
            </dd>
          </div>
        </dl>
        {model.planStatus !== 'active' ? (
          <Button
            type="button"
            className="mt-4 bg-green hover:bg-green/90"
            disabled={busy !== null || !actions.activatePlan}
            onClick={() => void run('plan', actions.activatePlan)}
          >
            Aktivoi paketti
          </Button>
        ) : null}
      </section>

      {/* ── Members ────────────────────────────────────── */}
      {membersSlot ?? (
        <section className="rounded-2xl border border-border bg-card p-6">
          <SectionTitle icon={<UsersThree className="h-5 w-5" weight="bold" />}>
            Hallitus & muokkaajat
          </SectionTitle>
          <ul className="mt-4 space-y-2">
            <li className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm">
              <span>Sinä</span>
              <span className="text-xs font-semibold text-muted-foreground">Omistaja</span>
            </li>
          </ul>
        </section>
      )}

      {/* ── Preview link ───────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <SectionTitle icon={<Eye className="h-5 w-5" weight="bold" />}>
          Esikatselulinkki
        </SectionTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          Jaa luonnos hallitukselle ennen julkaisua. Linkki näyttää aina uusimman tallennetun
          version, ei näy hakukoneissa ja vanhenee 14 päivässä.
        </p>
        {previewUrl ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Input
              readOnly
              value={previewUrl}
              className="max-w-md font-mono text-xs"
              onFocus={(e) => e.target.select()}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(previewUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? 'Kopioitu' : 'Kopioi'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy !== null || !actions.createPreviewLink}
              onClick={() =>
                void run('preview', async () => {
                  const res = await actions.createPreviewLink!(true);
                  setPreviewUrl(res.url);
                })
              }
            >
              Luo uusi (vanha lakkaa toimimasta)
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            disabled={busy !== null || !actions.createPreviewLink}
            onClick={() =>
              void run('preview', async () => {
                const res = await actions.createPreviewLink!(false);
                setPreviewUrl(res.url);
              })
            }
          >
            Luo esikatselulinkki
          </Button>
        )}
      </section>

      {/* ── Data ───────────────────────────────────────── */}
      {isOwner ? (
        <section className="rounded-2xl border border-border bg-card p-6" data-testid="site-data">
          <SectionTitle icon={<DownloadSimple className="h-5 w-5" weight="bold" />}>
            Tiedot & sivuston poistaminen
          </SectionTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            Lataa kaikki sivuston tiedot (luonnos, julkaistut versiot, jäsenet) JSON-tiedostona
            esimerkiksi varmuuskopioksi tai siirtoa varten.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-1.5"
              disabled={busy !== null || !actions.exportSite}
              onClick={() => void run('export', actions.exportSite)}
            >
              <DownloadSimple className="h-4 w-4" /> Lataa tiedot
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="text-red-600 hover:bg-red-500/10 hover:text-red-700"
              disabled={busy !== null || !actions.deleteSite}
              onClick={() => {
                const typed = window.prompt(
                  `Sivusto, sen versiot ja jäsenet poistetaan pysyvästi, ja osoite ${model.subdomain} vapautuu muille. Kirjoita "${model.subdomain}" vahvistaaksesi.`,
                );
                if (typed !== null) void run('delete', () => actions.deleteSite!(typed));
              }}
            >
              Poista sivusto pysyvästi
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-green">
      {icon}
      <h2 className="font-display text-lg font-bold text-foreground">{children}</h2>
    </div>
  );
}

function DomainStatus({
  domain,
  status,
  message,
  cnameTarget,
}: {
  domain: string;
  status: 'pending' | 'active' | 'error';
  message?: string | null;
  cnameTarget: string;
}) {
  if (status === 'active') {
    return <p className="text-sm text-green">✓ {domain} on käytössä ja https toimii.</p>;
  }
  return (
    <div
      className={`space-y-2 rounded-xl border p-4 text-sm ${
        status === 'error' ? 'border-red-500/30 bg-red-500/5' : 'border-border bg-muted/40'
      }`}
    >
      <p className="font-medium">
        {status === 'error' ? 'Domainin yhdistäminen ei onnistunut.' : 'Odotetaan DNS-asetuksia…'}
      </p>
      {message ? <p className="text-muted-foreground">{message}</p> : null}
      <p className="text-muted-foreground">Lisää domainisi DNS-asetuksiin tietue:</p>
      <table className="w-full font-mono text-xs">
        <thead className="text-left text-muted-foreground">
          <tr>
            <th className="pr-4 font-semibold">Tyyppi</th>
            <th className="pr-4 font-semibold">Nimi</th>
            <th className="font-semibold">Arvo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="pr-4">CNAME</td>
            <td className="pr-4">
              {domain.split('.').length > 2 ? domain.split('.')[0] : '@ / www'}
            </td>
            <td className="break-all">{cnameTarget}</td>
          </tr>
        </tbody>
      </table>
      <p className="text-xs text-muted-foreground">
        Juuridomainille (kilta.fi) käytä palveluntarjoajan ALIAS/ANAME- tai CNAME flattening -tukea.
        Tila päivittyy automaattisesti.
      </p>
    </div>
  );
}
