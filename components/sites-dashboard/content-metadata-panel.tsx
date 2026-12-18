'use client';

import {
  SITE_THEME_PRESETS,
  type SiteContent,
  type SiteThemePreset,
} from '@haalarikone/sites-shared';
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
        <h3 className="font-display text-lg font-bold">Teema</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {(Object.keys(SITE_THEME_PRESETS) as SiteThemePreset[]).map((id) => (
            <button
              key={id}
              type="button"
              className={`rounded-xl border px-3 py-2 text-left text-sm ${content.theme.preset === id ? 'border-green bg-green/5' : 'border-border'}`}
              onClick={() => onChange({ ...content, theme: { ...content.theme, preset: id } })}
            >
              <span className="font-semibold">{SITE_THEME_PRESETS[id].label.fi}</span>
            </button>
          ))}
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
