'use client';

import { resolveDesign, resolveThemePreset, type SiteContent } from '@haalarikone/sites-shared';
import { SiteStylePicker } from '@/components/sites-dashboard/site-style-picker';
import { LocalizedInput } from '@/components/sites-dashboard/localized-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ContentMetadataPanel({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: (next: SiteContent) => void;
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-display text-lg font-bold">Ulkoasu ja teema</h3>
        <div className="mt-3">
          <SiteStylePicker
            design={resolveDesign(content.theme)}
            preset={resolveThemePreset(content.theme)}
            overall={content.theme.primaryHex}
            brand={content.theme.accentHex ?? content.theme.primaryHex}
            onChange={({ design, preset }) =>
              onChange({ ...content, theme: { ...content.theme, design, preset } })
            }
          />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <Label className="text-xs text-muted-foreground">Haalariväri</Label>
            <Input
              value={content.theme.primaryHex}
              onChange={(e) =>
                onChange({ ...content, theme: { ...content.theme, primaryHex: e.target.value } })
              }
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Painikeväri</Label>
            <Input
              value={content.theme.accentHex ?? content.theme.primaryHex}
              onChange={(e) =>
                onChange({ ...content, theme: { ...content.theme, accentHex: e.target.value } })
              }
            />
          </div>
        </div>
        <LocalizedInput
          label="Yhdistyksen nimi"
          value={content.theme.orgName}
          onChange={(orgName) => onChange({ ...content, theme: { ...content.theme, orgName } })}
        />
      </section>

      <section
        className="rounded-xl border border-border bg-card p-4"
        data-testid="site-seo-settings"
      >
        <h3 className="font-display text-lg font-bold">Hakukoneet</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Oletuskuvaus ja jakokuva sivuille, joilla ei ole omaa. Sivukohtaiset asetukset löytyvät
          Sivut-paneelista.
        </p>
        <div className="mt-3 space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground" htmlFor="site-seo-desc">
              Sivuston kuvaus (FI)
            </Label>
            <textarea
              id="site-seo-desc"
              rows={2}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={content.seo?.description?.fi ?? ''}
              onChange={(e) =>
                onChange({
                  ...content,
                  seo: {
                    ...content.seo,
                    description: {
                      en: content.seo?.description?.en ?? '',
                      sv: content.seo?.description?.sv ?? '',
                      fi: e.target.value,
                    },
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground" htmlFor="site-seo-og">
              Oletusjakokuva (URL)
            </Label>
            <Input
              id="site-seo-og"
              value={content.seo?.ogImageUrl ?? ''}
              placeholder="https://…"
              onChange={(e) =>
                onChange({
                  ...content,
                  seo: { ...content.seo, ogImageUrl: e.target.value || undefined },
                })
              }
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground" htmlFor="site-seo-gsc">
              Google Search Console -vahvistus
            </Label>
            <Input
              id="site-seo-gsc"
              className="font-mono text-xs"
              value={content.seo?.googleSiteVerification ?? ''}
              placeholder='Liitä koko <meta name="google-site-verification" …> -tagi'
              onChange={(e) => {
                // Accept the whole meta tag as Search Console shows it, keep only the token.
                const raw = e.target.value.trim();
                const token = (/content=["']([^"']+)["']/.exec(raw)?.[1] ?? raw).replace(
                  /[^A-Za-z0-9_-]/g,
                  '',
                );
                onChange({
                  ...content,
                  seo: { ...content.seo, googleSiteVerification: token || undefined },
                });
              }}
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Search Consolessa valitse vahvistustavaksi HTML-tagi. Julkaise sivusto ennen kuin
              painat Googlessa ”Vahvista”.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-green"
              checked={Boolean(content.seo?.noindex)}
              onChange={(e) =>
                onChange({
                  ...content,
                  seo: { ...content.seo, noindex: e.target.checked || undefined },
                })
              }
            />
            Piilota koko sivusto hakukoneilta
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-display text-lg font-bold">Tapahtumat</h3>
        <div className="mt-3 space-y-4">
          {content.events.map((event, index) => (
            <div key={event.id} className="rounded-lg border border-border p-3">
              <LocalizedInput
                label={`Tapahtuma ${index + 1} — otsikko`}
                value={event.title}
                onChange={(title) => {
                  const events = [...content.events];
                  events[index] = { ...event, title };
                  onChange({ ...content, events });
                }}
              />
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Alkaa</Label>
                  <Input
                    type="datetime-local"
                    value={event.startsAt.slice(0, 16)}
                    onChange={(e) => {
                      const events = [...content.events];
                      events[index] = {
                        ...event,
                        startsAt: new Date(e.target.value).toISOString(),
                      };
                      onChange({ ...content, events });
                    }}
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Slug</Label>
                  <Input
                    value={event.slug}
                    onChange={(e) => {
                      const events = [...content.events];
                      events[index] = { ...event, slug: e.target.value };
                      onChange({ ...content, events });
                    }}
                  />
                </div>
              </div>
              <LocalizedInput
                label="Tiivistelmä"
                value={event.summary}
                onChange={(summary) => {
                  const events = [...content.events];
                  events[index] = { ...event, summary };
                  onChange({ ...content, events });
                }}
                multiline
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-display text-lg font-bold">Hallitus</h3>
        <div className="mt-3 space-y-4">
          {content.board.map((member, index) => (
            <div key={member.id} className="rounded-lg border border-border p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Nimi</Label>
                  <Input
                    value={member.name}
                    onChange={(e) => {
                      const board = [...content.board];
                      board[index] = { ...member, name: e.target.value };
                      onChange({ ...content, board });
                    }}
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Sähköposti</Label>
                  <Input
                    value={member.email ?? ''}
                    onChange={(e) => {
                      const board = [...content.board];
                      board[index] = { ...member, email: e.target.value || undefined };
                      onChange({ ...content, board });
                    }}
                  />
                </div>
              </div>
              <LocalizedInput
                label="Rooli"
                value={member.role}
                onChange={(role) => {
                  const board = [...content.board];
                  board[index] = { ...member, role };
                  onChange({ ...content, board });
                }}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
