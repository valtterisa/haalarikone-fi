'use client';

import { useEffect, useState } from 'react';
import type { ShowcaseOrg } from '@/lib/sites-product/landing-showcase';
import { cn } from '@/lib/utils';

type Labels = {
  pickOrg: string;
  nav: [string, string, string, string];
  heroTitle: string;
  heroBody: string;
  join: string;
  nextEvent: string;
  eventTitle: string;
  eventMonth: string;
  board: string;
  overallColor: string;
};

/**
 * Hero demo: a miniature org site that re-themes itself with real overall colours
 * from Haalarikone's dataset. Pure HTML/CSS — crisp at any size, no screenshots.
 */
export function SitesThemeShowcase({ orgs, labels }: { orgs: ShowcaseOrg[]; labels: Labels }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const org = orgs[index] ?? orgs[0];

  useEffect(() => {
    if (paused || orgs.length < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % orgs.length), 3200);
    return () => window.clearInterval(timer);
  }, [paused, orgs.length]);

  if (!org) return null;

  // Light overalls (yellow, white…) get a dark ink so text stays readable.
  const brand = org.overallHex;
  const onBrand = org.onOverallHex;
  const initial = org.name.slice(0, 1).toUpperCase();

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      data-testid="sites-theme-showcase"
    >
      <div
        className="absolute -inset-y-6 inset-x-0 -z-10 rounded-[2.5rem] opacity-40 blur-3xl transition-colors duration-700"
        style={{ background: brand }}
        aria-hidden
      />
      <div
        className="overflow-hidden rounded-2xl border border-border/80 bg-background shadow-[0_40px_90px_-30px_rgba(0,0,0,0.45)]"
        aria-hidden
      >
        {/* Browser chrome */}
        <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-green/80" />
          <p className="ml-2 truncate rounded-md bg-background px-3 py-0.5 font-mono text-[11px] text-muted-foreground">
            {org.slug}.fi
          </p>
        </div>

        {/* Mini site */}
        <div className="bg-slate-50 text-slate-900 transition-colors duration-700">
          <div className="flex items-center gap-2 bg-slate-950 px-4 py-2.5 text-white">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-extrabold transition-colors duration-700"
              style={{ background: brand, color: onBrand }}
            >
              {initial}
            </span>
            <span className="text-xs font-bold">{org.name}</span>
            <span className="ml-auto hidden gap-3 text-[10px] text-slate-300 sm:flex">
              {labels.nav.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </span>
          </div>

          <div
            className="relative overflow-hidden px-5 py-7 text-white transition-[background] duration-700 sm:px-7 sm:py-9"
            style={{
              background: `linear-gradient(115deg, color-mix(in srgb, ${brand} 85%, #020617) 0%, color-mix(in srgb, ${brand} 45%, #020617) 100%)`,
            }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 py-0.5 pl-0.5 pr-2 text-[10px] font-semibold ring-1 ring-white/25">
              <span
                className="h-3 w-3 rounded-full ring-1 ring-white/70"
                style={{ background: brand }}
              />
              {org.name}
            </span>
            <p className="mt-3 max-w-[18rem] font-display text-xl font-extrabold leading-tight sm:text-2xl">
              {labels.heroTitle}
            </p>
            <p className="mt-2 max-w-[20rem] text-[11px] leading-relaxed text-white/85">
              {labels.heroBody}
            </p>
            <span className="mt-4 inline-flex rounded-full bg-white px-3.5 py-1.5 text-[10px] font-bold text-slate-900">
              {labels.join} →
            </span>
            <div
              className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full opacity-40 blur-2xl"
              style={{ background: brand }}
            />
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-[1.2fr_1fr] sm:p-5">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div
                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg font-extrabold leading-none text-white transition-colors duration-700"
                style={{ background: `color-mix(in srgb, ${brand} 80%, #020617)` }}
              >
                <span className="text-sm">12</span>
                <span className="text-[8px] uppercase opacity-90">{labels.eventMonth}</span>
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  {labels.nextEvent}
                </p>
                <p className="truncate text-xs font-bold">{labels.eventTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-bold transition-colors duration-700"
                  style={{
                    background: `color-mix(in srgb, ${brand} ${90 - i * 20}%, #ffffff)`,
                    color: i === 0 ? onBrand : '#0f172a',
                  }}
                >
                  {['PJ', 'RH', 'VV'][i]}
                </span>
              ))}
              <span className="ml-1 text-[10px] font-semibold text-slate-600">{labels.board}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Org picker (real data) */}
      <div className="mt-5">
        <p className="text-xs font-semibold text-muted-foreground">{labels.pickOrg}</p>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={labels.pickOrg}>
          {orgs.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              role="radio"
              aria-checked={i === index}
              onClick={() => {
                setIndex(i);
                setPaused(true);
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                i === index
                  ? 'border-foreground/60 bg-foreground text-background'
                  : 'border-border bg-background text-foreground hover:border-foreground/40',
              )}
              title={`${item.school} · ${labels.overallColor}: ${item.colorLabel}`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                style={{ background: item.overallHex }}
                aria-hidden
              />
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
