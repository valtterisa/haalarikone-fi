'use client';

import '@haalarikone/sites-blocks/styles.css';
import {
  SITE_DESIGNS,
  SITE_THEME_ORDER,
  SITE_THEME_PRESETS,
  type SiteDesign,
  type SiteThemePreset,
} from '@haalarikone/sites-shared';

/** Small wireframe of each design, drawn with the selected theme's tokens. */
function DesignSketch({ design, overall }: { design: SiteDesign; overall: string }) {
  if (design === 'clean') {
    return (
      <div className="space-y-1.5 rounded-lg bg-slate-50 p-2">
        <div
          className="flex h-12 items-end rounded-md p-1.5"
          style={{ background: `linear-gradient(to top, #0f172a, ${overall})` }}
        >
          <div className="h-1.5 w-1/2 rounded-full bg-white/90" />
        </div>
        <div className="grid grid-cols-3 gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-7 rounded border border-slate-200 bg-white shadow-sm" />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-1.5 rounded-lg bg-[#f6f2ea] p-2">
      <div
        className="relative flex h-12 items-center rounded-md border-2 border-[#16130f] p-1.5"
        style={{ background: overall }}
      >
        <div className="h-2 w-1/2 rounded-sm bg-[#16130f]" />
        <div className="absolute right-1.5 top-1.5 h-8 w-8 rounded-full border-2 border-dashed border-[#16130f] bg-white" />
      </div>
      <div className="h-1.5 bg-[repeating-linear-gradient(-45deg,#c9ccd1_0_4px,#eef0f3_4px_8px)]" />
      <div className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-7 rounded border-2 border-[#16130f] bg-white shadow-[2px_2px_0_0_#16130f]"
          />
        ))}
      </div>
    </div>
  );
}

/** A tiny card rendered with the theme's real tokens (font, radius, border, shadow, palette). */
function ThemeSwatch({
  id,
  overall,
  brand,
}: {
  id: SiteThemePreset;
  overall: string;
  brand: string;
}) {
  const t = SITE_THEME_PRESETS[id];
  const p = t.light;
  const line = t.line === 'ink' ? p.ink : `color-mix(in srgb, ${p.ink} 14%, transparent)`;
  return (
    <div
      className="rounded-lg p-2.5"
      style={{
        background: `color-mix(in srgb, ${overall} ${t.paperTint}%, ${p.paper})`,
        ['--ink' as string]: p.ink,
        ['--overall' as string]: overall,
      }}
    >
      <div
        className="p-2.5"
        style={{
          background: p.card,
          color: p.ink,
          border: `${t.borderWidth} solid ${line}`,
          borderRadius: t.radius,
          boxShadow: t.shadow,
        }}
      >
        <p
          className="truncate text-base leading-tight"
          style={{
            fontFamily: t.fontDisplay,
            fontWeight: t.displayWeight,
            letterSpacing: t.displayTracking,
          }}
        >
          Sitsit
        </p>
        <p
          className="mt-0.5 truncate text-[10px]"
          style={{ fontFamily: t.fontBody, color: p.muted }}
        >
          pe 14.2. klo 18
        </p>
        <span
          className="mt-2 inline-block px-2 py-0.5 text-[10px] font-bold text-white"
          style={{ background: brand, borderRadius: t.buttonRadius, fontFamily: t.fontBody }}
        >
          Ilmoittaudu
        </span>
      </div>
    </div>
  );
}

export function SiteStylePicker({
  design,
  preset,
  overall,
  brand = overall,
  onChange,
}: {
  design: SiteDesign;
  preset: SiteThemePreset;
  overall: string;
  /** Button colour (accent); defaults to the overall colour. */
  brand?: string;
  onChange: (next: { design: SiteDesign; preset: SiteThemePreset }) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold">Ulkoasu</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(Object.keys(SITE_DESIGNS) as SiteDesign[]).map((id) => {
            const active = design === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange({
                    design: id,
                    // Switching design also switches to a theme made for it, unless one already is.
                    preset:
                      SITE_THEME_PRESETS[preset].design === id
                        ? preset
                        : id === 'clean'
                          ? 'clean'
                          : 'bold',
                  })
                }
                className={`rounded-2xl border p-3 text-left transition ${active ? 'border-green ring-2 ring-green/30' : 'border-border hover:border-green/40'}`}
              >
                <DesignSketch design={id} overall={overall} />
                <p className="mt-3 font-display font-bold">{SITE_DESIGNS[id].label.fi}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {SITE_DESIGNS[id].description.fi}
                </p>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold">Teema</p>
        <p className="text-xs text-muted-foreground">
          Fontit, pyöristykset, varjot ja taustasävyt. Toimii kummankin ulkoasun kanssa.
        </p>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {SITE_THEME_ORDER.map((id) => {
            const active = preset === id;
            const t = SITE_THEME_PRESETS[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                title={t.description.fi}
                onClick={() => onChange({ design, preset: id })}
                className={`rounded-2xl border p-2 text-left transition ${active ? 'border-green ring-2 ring-green/30' : 'border-border hover:border-green/40'}`}
              >
                <ThemeSwatch id={id} overall={overall} brand={brand} />
                <p className="mt-2 px-1 text-sm font-semibold">{t.label.fi}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
