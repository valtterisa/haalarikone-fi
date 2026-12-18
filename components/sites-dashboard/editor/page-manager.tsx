'use client';

import { ArrowDown, ArrowUp, Copy, EyeSlash, House, Plus, Trash } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import {
  ALL_SITE_LOCALES,
  PAGE_TEMPLATES,
  addCustomPage,
  duplicatePage,
  excerpt,
  isBuiltinPageKey,
  movePage,
  normalizePagePath,
  pageNavPlacement,
  pagePathError,
  removePage,
  routeUrlPath,
  siteLocales,
  updatePage,
  type LocalizedString,
  type PageNav,
  type PageTemplate,
  type SiteContent,
  type SiteLocale,
  type SitePage,
} from '@haalarikone/sites-shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const NAV_LABEL: Record<PageNav, string> = {
  header: 'Ylävalikko',
  footer: 'Alatunniste',
  none: 'Piilossa',
};

const LOCALE_NAME: Record<SiteLocale, string> = { fi: 'Suomi', en: 'English', sv: 'Svenska' };

/* ────────────────────────────────────────────────────────────
 * Left rail: page list + add page + languages
 * ──────────────────────────────────────────────────────────── */

export function PagesRail({
  content,
  pageKey,
  onSelect,
  onChange,
}: {
  content: SiteContent;
  pageKey: string;
  onSelect: (key: string) => void;
  onChange: (next: SiteContent) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [template, setTemplate] = useState<PageTemplate>('text');
  const locales = siteLocales(content);

  function create() {
    const { site, key } = addCustomPage(content, name, template);
    onChange(site);
    onSelect(key);
    setAdding(false);
    setName('');
    setTemplate('text');
  }

  return (
    <div className="space-y-4" data-testid="editor-pages-rail">
      <ul className="space-y-0.5">
        {content.pages.map((p, i) => {
          const nav = pageNavPlacement(p);
          const active = p.key === pageKey;
          return (
            <li key={p.key} className="group relative">
              <button
                type="button"
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition',
                  active ? 'bg-green text-white' : 'hover:bg-muted',
                )}
                onClick={() => onSelect(p.key)}
                data-testid={`editor-page-${p.key}`}
              >
                {p.key === 'home' ? (
                  <House className="h-3.5 w-3.5 shrink-0" weight="bold" />
                ) : nav === 'none' ? (
                  <EyeSlash
                    className={cn('h-3.5 w-3.5 shrink-0', !active && 'text-muted-foreground')}
                  />
                ) : (
                  <span className="w-3.5 shrink-0" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.navLabel.fi || p.key}</span>
                  <span
                    className={cn(
                      'block truncate font-mono text-[10px]',
                      active ? 'text-white/75' : 'text-muted-foreground',
                    )}
                  >
                    {p.path}
                  </span>
                </span>
              </button>
              {p.key !== 'home' ? (
                <span
                  className={cn(
                    'absolute right-1 top-1/2 flex -translate-y-1/2 gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100',
                  )}
                >
                  <MiniButton
                    label="Siirrä ylös"
                    active={active}
                    disabled={i <= 1}
                    onClick={() => onChange(movePage(content, p.key, -1))}
                  >
                    <ArrowUp className="h-3 w-3" weight="bold" />
                  </MiniButton>
                  <MiniButton
                    label="Siirrä alas"
                    active={active}
                    disabled={i === content.pages.length - 1}
                    onClick={() => onChange(movePage(content, p.key, 1))}
                  >
                    <ArrowDown className="h-3 w-3" weight="bold" />
                  </MiniButton>
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <form
          className="space-y-3 rounded-xl border border-border bg-background p-3"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
          data-testid="editor-add-page-form"
        >
          <div className="space-y-1">
            <label htmlFor="new-page-name" className="text-xs font-semibold">
              Sivun nimi
            </label>
            <Input
              id="new-page-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="esim. Vuosijuhlat"
              className="h-8 text-sm"
            />
            <p className="font-mono text-[10px] text-muted-foreground">
              {normalizePagePath(name || 'uusi-sivu')}
            </p>
          </div>
          <fieldset className="space-y-1">
            <legend className="mb-1 text-xs font-semibold">Pohja</legend>
            {(Object.keys(PAGE_TEMPLATES) as PageTemplate[]).map((t) => (
              <label
                key={t}
                className={cn(
                  'flex cursor-pointer items-start gap-2 rounded-lg border px-2 py-1.5 text-xs transition',
                  template === t ? 'border-green bg-green/5' : 'border-transparent hover:bg-muted',
                )}
              >
                <input
                  type="radio"
                  name="page-template"
                  className="mt-0.5 accent-green"
                  checked={template === t}
                  onChange={() => setTemplate(t)}
                />
                <span>
                  <span className="block font-semibold">{PAGE_TEMPLATES[t].label}</span>
                  <span className="text-muted-foreground">{PAGE_TEMPLATES[t].description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              className="h-8 flex-1 bg-green text-xs hover:bg-green/90"
            >
              Luo sivu
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-8 text-xs"
              onClick={() => setAdding(false)}
            >
              Peru
            </Button>
          </div>
        </form>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 w-full gap-1.5 border-dashed text-xs"
          onClick={() => setAdding(true)}
          data-testid="editor-add-page"
        >
          <Plus className="h-3.5 w-3.5" weight="bold" />
          Uusi sivu
        </Button>
      )}

      <div className="border-t border-border pt-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Kielet
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Vain valitut kielet julkaistaan ja näkyvät kielivalikossa.
        </p>
        <ul className="mt-2 space-y-1">
          {ALL_SITE_LOCALES.map((loc) => {
            const on = locales.includes(loc);
            const isDefault = loc === 'fi';
            return (
              <li key={loc}>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="accent-green"
                    checked={on}
                    disabled={isDefault}
                    onChange={() => {
                      const next = on ? locales.filter((l) => l !== loc) : [...locales, loc];
                      onChange({
                        ...content,
                        locales: ALL_SITE_LOCALES.filter((l) => next.includes(l)),
                      });
                    }}
                  />
                  {LOCALE_NAME[loc]}
                  {isDefault ? (
                    <span className="text-[10px] text-muted-foreground">(oletus)</span>
                  ) : null}
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function MiniButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'rounded p-1 disabled:opacity-30',
        active
          ? 'bg-white/20 text-white hover:bg-white/30'
          : 'bg-card text-muted-foreground shadow-sm hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}

/* ────────────────────────────────────────────────────────────
 * Right inspector (nothing selected): settings for the current page
 * ──────────────────────────────────────────────────────────── */

function setLoc(
  value: LocalizedString | undefined,
  locale: SiteLocale,
  text: string,
): LocalizedString {
  return { fi: '', en: '', sv: '', ...value, [locale]: text };
}

function firstHeroSubtitle(page: SitePage, locale: SiteLocale): string {
  const hero = page.blocks.find((b) => b.type === 'hero');
  if (hero?.type === 'hero') return hero.subtitle?.[locale] || hero.subtitle?.fi || '';
  const text = page.blocks.find((b) => b.type === 'richText');
  return text?.type === 'richText' ? text.body[locale] || text.body.fi : '';
}

export function PageSettings({
  content,
  page,
  locale,
  siteOrigin,
  onChange,
  onDeleted,
  onSelect,
}: {
  content: SiteContent;
  page: SitePage;
  locale: SiteLocale;
  siteOrigin: string;
  onChange: (next: SiteContent) => void;
  onDeleted: () => void;
  onSelect: (key: string) => void;
}) {
  const [pathDraft, setPathDraft] = useState(page.path);
  useEffect(() => setPathDraft(page.path), [page.key, page.path]);
  const pathError = pathDraft === page.path ? null : pagePathError(content, page.key, pathDraft);
  const isHome = page.key === 'home';
  const nav = pageNavPlacement(page);
  const patch = (p: Partial<SitePage>) => onChange(updatePage(content, page.key, p));
  const seo = page.seo ?? {};
  const label = page.navLabel[locale] || page.navLabel.fi || page.key;
  const orgName = content.theme.orgName[locale] || content.theme.orgName.fi;

  const previewTitle = seo.title?.[locale] || (isHome ? orgName : `${label} | ${orgName}`);
  const previewDesc = excerpt(
    seo.description?.[locale] ||
      firstHeroSubtitle(page, locale) ||
      content.seo?.description?.[locale] ||
      '',
  );
  const host = siteOrigin.replace(/^https?:\/\//, '');
  const urlPath = routeUrlPath(content, locale, page.path);
  const noindex = Boolean(seo.noindex || content.seo?.noindex);

  return (
    <div className="space-y-5 text-sm" data-testid="editor-page-settings">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Sivun asetukset · {locale.toUpperCase()}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Klikkaa lohkoa esikatselussa muokataksesi sitä.
        </p>
      </div>

      <Field label="Nimi valikossa" htmlFor="page-label">
        <Input
          id="page-label"
          className="h-8"
          value={page.navLabel[locale] ?? ''}
          placeholder={locale !== 'fi' ? page.navLabel.fi : undefined}
          onChange={(e) => patch({ navLabel: setLoc(page.navLabel, locale, e.target.value) })}
        />
      </Field>

      <Field
        label="Osoite"
        htmlFor="page-path"
        hint={
          isHome
            ? 'Etusivu on aina sivuston juuressa.'
            : 'Muutos päivittää valikon linkit automaattisesti.'
        }
        error={pathError}
      >
        <Input
          id="page-path"
          className="h-8 font-mono text-xs"
          value={pathDraft}
          disabled={isHome}
          onChange={(e) => setPathDraft(e.target.value)}
          onBlur={() => {
            const clean = normalizePagePath(pathDraft);
            setPathDraft(clean);
            if (clean !== page.path && !pagePathError(content, page.key, clean))
              patch({ path: clean });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
        />
      </Field>

      {!isHome ? (
        <Field label="Näkyy" htmlFor="page-nav">
          <div
            className="grid grid-cols-3 gap-1 rounded-lg border border-border p-0.5"
            id="page-nav"
            role="radiogroup"
          >
            {(Object.keys(NAV_LABEL) as PageNav[]).map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={nav === n}
                className={cn(
                  'rounded-md px-1 py-1 text-[11px] font-semibold transition',
                  nav === n ? 'bg-green text-white' : 'text-muted-foreground hover:text-foreground',
                )}
                onClick={() => patch({ nav: n })}
              >
                {NAV_LABEL[n]}
              </button>
            ))}
          </div>
        </Field>
      ) : null}

      <div className="space-y-3 border-t border-border pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Hakukoneet
        </p>

        <div
          className="rounded-xl border border-border bg-background p-3"
          data-testid="editor-serp-preview"
        >
          <p className="truncate text-[11px] text-muted-foreground">
            {host}
            {urlPath === '/'
              ? ''
              : ` › ${urlPath
                  .replace(/^\/|\/$/g, '')
                  .split('/')
                  .join(' › ')}`}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[15px] leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
            {previewTitle}
          </p>
          <p className="mt-1 line-clamp-3 text-[12px] leading-snug text-muted-foreground">
            {previewDesc || (
              <span className="italic">Lisää kuvaus, niin Google näyttää sen tässä.</span>
            )}
          </p>
          {noindex ? (
            <p className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <EyeSlash className="h-3.5 w-3.5" /> Piilotettu hakukoneilta
            </p>
          ) : null}
        </div>

        <Field
          label="Otsikko (title)"
          htmlFor="seo-title"
          hint={`${previewTitle.length}/60 merkkiä`}
        >
          <Input
            id="seo-title"
            className="h-8"
            value={seo.title?.[locale] ?? ''}
            placeholder={isHome ? orgName : `${label} | ${orgName}`}
            onChange={(e) =>
              patch({ seo: { ...seo, title: setLoc(seo.title, locale, e.target.value) } })
            }
          />
        </Field>
        <Field
          label="Kuvaus (meta description)"
          htmlFor="seo-desc"
          hint={`${(seo.description?.[locale] ?? '').length}/160 merkkiä · tyhjänä käytetään sivun ingressiä`}
        >
          <textarea
            id="seo-desc"
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={seo.description?.[locale] ?? ''}
            onChange={(e) =>
              patch({
                seo: { ...seo, description: setLoc(seo.description, locale, e.target.value) },
              })
            }
          />
        </Field>
        <Field
          label="Jakokuva (URL)"
          htmlFor="seo-og"
          hint="Näkyy kun linkki jaetaan somessa. 1200×630 px."
        >
          <Input
            id="seo-og"
            className="h-8 font-mono text-xs"
            value={seo.ogImageUrl ?? ''}
            placeholder="https://…"
            onChange={(e) => patch({ seo: { ...seo, ogImageUrl: e.target.value || undefined } })}
          />
        </Field>
        <label className="flex items-center gap-2 text-[13px]">
          <input
            type="checkbox"
            className="accent-green"
            checked={Boolean(seo.noindex)}
            onChange={(e) => patch({ seo: { ...seo, noindex: e.target.checked || undefined } })}
          />
          Piilota tämä sivu hakukoneilta
        </label>
      </div>

      {!isHome ? (
        <div className="flex gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 flex-1 gap-1.5 text-xs"
            onClick={() => {
              const { site, key } = duplicatePage(content, page.key);
              onChange(site);
              onSelect(key);
            }}
          >
            <Copy className="h-3.5 w-3.5" /> Monista
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 flex-1 gap-1.5 text-xs text-red-600 hover:bg-red-500/10 hover:text-red-700"
            data-testid="editor-delete-page"
            onClick={() => {
              const what = isBuiltinPageKey(page.key)
                ? ' Sen voi lisätä myöhemmin uudelleen tyhjänä.'
                : '';
              if (window.confirm(`Poistetaanko sivu "${label}"?${what}`)) {
                onChange(removePage(content, page.key));
                onDeleted();
              }
            }}
          >
            <Trash className="h-3.5 w-3.5" /> Poista
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
