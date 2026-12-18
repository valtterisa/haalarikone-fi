import type { SiteDesign, SiteTheme, SiteThemePreset } from './site-content';

type Localized = { fi: string; en: string; sv: string };

type Palette = {
  /** Page background; mixed with the overall colour by `paperTint` percent. */
  paper: string;
  card: string;
  ink: string;
  muted: string;
};

/**
 * A theme is a set of design tokens. They are emitted as CSS variables and
 * exposed to Tailwind through `@haalarikone/sites-blocks/tailwind-preset`
 * (`bg-site-card`, `rounded-site`, `shadow-site`, `font-site-display`, …),
 * so switching theme restyles every block without touching markup.
 */
export type SiteThemeTokens = {
  id: SiteThemePreset;
  label: Localized;
  description: Localized;
  /** Design the theme was made for; used when the site has not picked one. */
  design: SiteDesign;
  fontDisplay: string;
  fontBody: string;
  displayWeight: number;
  displayTracking: string;
  radius: string;
  buttonRadius: string;
  borderWidth: string;
  /** Card/button outline: the text colour (graphic look) or a soft rule. */
  line: 'ink' | 'rule';
  shadow: string;
  shadowHover: string;
  paperTint: number;
  light: Palette;
  dark: Palette;
};

const BRICOLAGE = '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const DM_SANS = '"DM Sans Variable", "DM Sans", system-ui, sans-serif';
const JAKARTA = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';
const FRAUNCES = '"Fraunces Variable", Fraunces, ui-serif, Georgia, serif';

const SOFT_SHADOW = '0 1px 2px rgb(15 23 42 / 0.06), 0 12px 32px -14px rgb(15 23 42 / 0.22)';
const SOFT_SHADOW_HOVER = '0 2px 4px rgb(15 23 42 / 0.06), 0 22px 44px -16px rgb(15 23 42 / 0.3)';

export const SITE_THEME_PRESETS: Record<SiteThemePreset, SiteThemeTokens> = {
  bold: {
    id: 'bold',
    label: { fi: 'Haalari', en: 'Overall', sv: 'Overall' },
    description: {
      fi: 'Lämmin paperi, mustat ääriviivat ja tarramaiset varjot.',
      en: 'Warm paper, ink outlines and sticker-like shadows.',
      sv: 'Varmt papper, svarta konturer och klistermärkesskuggor.',
    },
    design: 'haalari',
    fontDisplay: BRICOLAGE,
    fontBody: DM_SANS,
    displayWeight: 800,
    displayTracking: '-0.03em',
    radius: '0.9rem',
    buttonRadius: '999px',
    borderWidth: '2px',
    line: 'ink',
    shadow: '5px 5px 0 0 var(--ink)',
    shadowHover: '7px 7px 0 0 var(--ink)',
    paperTint: 5,
    light: { paper: '#f6f2ea', card: '#fffdf8', ink: '#16130f', muted: '#4a443c' },
    dark: { paper: '#12100d', card: '#1d1a16', ink: '#f3ede3', muted: '#cfc7bb' },
  },
  playful: {
    id: 'playful',
    label: { fi: 'Pirteä', en: 'Playful', sv: 'Lekfull' },
    description: {
      fi: 'Värikäs tausta, isot pyöristykset ja paksut ääriviivat.',
      en: 'Colourful background, big rounded corners, thick outlines.',
      sv: 'Färgglad bakgrund, stora rundningar och tjocka konturer.',
    },
    design: 'haalari',
    fontDisplay: BRICOLAGE,
    fontBody: JAKARTA,
    displayWeight: 800,
    displayTracking: '-0.035em',
    radius: '1.6rem',
    buttonRadius: '999px',
    borderWidth: '3px',
    line: 'ink',
    shadow: '6px 6px 0 0 var(--ink)',
    shadowHover: '9px 9px 0 0 var(--ink)',
    paperTint: 16,
    light: { paper: '#fffaf0', card: '#ffffff', ink: '#1a1033', muted: '#4b4166' },
    dark: { paper: '#120d20', card: '#1e1733', ink: '#f6f1ff', muted: '#c4bbd9' },
  },
  night: {
    id: 'night',
    label: { fi: 'Yö', en: 'Night', sv: 'Natt' },
    description: {
      fi: 'Aina tumma, haalarinvärinen hehku ja kontrastikkaat kortit.',
      en: 'Always dark, overall-coloured glow and high-contrast cards.',
      sv: 'Alltid mörk, overallfärgad glöd och kontrastrika kort.',
    },
    design: 'haalari',
    fontDisplay: BRICOLAGE,
    fontBody: DM_SANS,
    displayWeight: 800,
    displayTracking: '-0.03em',
    radius: '1rem',
    buttonRadius: '999px',
    borderWidth: '2px',
    line: 'ink',
    shadow: '5px 5px 0 0 var(--overall)',
    shadowHover: '7px 7px 0 0 var(--overall)',
    paperTint: 8,
    light: { paper: '#0e0c14', card: '#1a1724', ink: '#f5f2ff', muted: '#b9b3cc' },
    dark: { paper: '#0e0c14', card: '#1a1724', ink: '#f5f2ff', muted: '#b9b3cc' },
  },
  clean: {
    id: 'clean',
    label: { fi: 'Selkeä', en: 'Clean', sv: 'Ren' },
    description: {
      fi: 'Valkoinen, ilmava ja moderni. Pehmeät varjot ja pyöreät napit.',
      en: 'White, airy and modern. Soft shadows and rounded buttons.',
      sv: 'Vit, luftig och modern. Mjuka skuggor och runda knappar.',
    },
    design: 'clean',
    fontDisplay: JAKARTA,
    fontBody: JAKARTA,
    displayWeight: 750,
    displayTracking: '-0.035em',
    radius: '1.1rem',
    buttonRadius: '999px',
    borderWidth: '1px',
    line: 'rule',
    shadow: SOFT_SHADOW,
    shadowHover: SOFT_SHADOW_HOVER,
    paperTint: 0,
    light: { paper: '#f7f8fa', card: '#ffffff', ink: '#0f172a', muted: '#475569' },
    dark: { paper: '#0b1120', card: '#131c2e', ink: '#f1f5f9', muted: '#94a3b8' },
  },
  editorial: {
    id: 'editorial',
    label: { fi: 'Klassinen', en: 'Classic', sv: 'Klassisk' },
    description: {
      fi: 'Serif-otsikot, lämpimät sävyt ja rauhallinen rytmi.',
      en: 'Serif headlines, warm tones and a calm rhythm.',
      sv: 'Serif-rubriker, varma toner och lugn rytm.',
    },
    design: 'clean',
    fontDisplay: FRAUNCES,
    fontBody: DM_SANS,
    displayWeight: 600,
    displayTracking: '-0.015em',
    radius: '0.6rem',
    buttonRadius: '0.6rem',
    borderWidth: '1px',
    line: 'rule',
    shadow: '0 1px 2px rgb(28 25 23 / 0.06), 0 10px 28px -16px rgb(28 25 23 / 0.25)',
    shadowHover: '0 2px 4px rgb(28 25 23 / 0.07), 0 18px 40px -18px rgb(28 25 23 / 0.32)',
    paperTint: 3,
    light: { paper: '#faf7f2', card: '#ffffff', ink: '#1c1917', muted: '#57534e' },
    dark: { paper: '#14110f', card: '#1f1b18', ink: '#f5f0e8', muted: '#a8a29e' },
  },
  sharp: {
    id: 'sharp',
    label: { fi: 'Minimal', en: 'Minimal', sv: 'Minimal' },
    description: {
      fi: 'Mustavalkoinen, terävät kulmat, ei varjoja. Väri tulee haalarista.',
      en: 'Black and white, sharp corners, no shadows. Colour comes from the overall.',
      sv: 'Svartvit, skarpa hörn, inga skuggor. Färgen kommer från overallen.',
    },
    design: 'clean',
    fontDisplay: JAKARTA,
    fontBody: JAKARTA,
    displayWeight: 800,
    displayTracking: '-0.045em',
    radius: '0',
    buttonRadius: '0',
    borderWidth: '1px',
    line: 'ink',
    shadow: 'none',
    shadowHover: '0 0 0 1px var(--ink)',
    paperTint: 0,
    light: { paper: '#ffffff', card: '#ffffff', ink: '#0a0a0a', muted: '#525252' },
    dark: { paper: '#0a0a0a', card: '#111111', ink: '#fafafa', muted: '#a3a3a3' },
  },
};

/** Display order in pickers: graphic themes first, then the calmer ones. */
export const SITE_THEME_ORDER: SiteThemePreset[] = [
  'bold',
  'playful',
  'night',
  'clean',
  'editorial',
  'sharp',
];

export const SITE_DESIGNS: Record<SiteDesign, { label: Localized; description: Localized }> = {
  haalari: {
    label: { fi: 'Haalari', en: 'Overall', sv: 'Overall' },
    description: {
      fi: 'Haalarikulttuurista: merkit, saumat, heijastinnauha ja lippumaiset tapahtumat.',
      en: 'Student overall culture: patches, seams, reflective tape and ticket-style events.',
      sv: 'Overallkultur: märken, sömmar, reflexband och biljettliknande evenemang.',
    },
  },
  clean: {
    label: { fi: 'Selkeä', en: 'Clean', sv: 'Ren' },
    description: {
      fi: 'Moderni yhdistyssivu: iso kuva, siistit kortit ja paljon tilaa.',
      en: 'A modern organisation site: big photo, tidy cards and plenty of space.',
      sv: 'En modern föreningssida: stor bild, prydliga kort och mycket luft.',
    },
  },
};

export function resolveThemePreset(theme: SiteTheme): SiteThemePreset {
  return theme.preset ?? 'bold';
}

export function resolveDesign(theme: SiteTheme): SiteDesign {
  return theme.design ?? SITE_THEME_PRESETS[resolveThemePreset(theme)].design;
}

function paletteVars(p: Palette, tint: number, line: SiteThemeTokens['line']): string {
  return [
    `--paper: color-mix(in srgb, var(--overall) ${tint}%, ${p.paper});`,
    `--card: ${p.card};`,
    `--ink: ${p.ink};`,
    `--muted-ink: ${p.muted};`,
    `--rule: color-mix(in srgb, ${p.ink} 16%, transparent);`,
    `--hk-line: ${line === 'ink' ? p.ink : `color-mix(in srgb, ${p.ink} 13%, transparent)`};`,
  ].join(' ');
}

/** CSS declarations for the light palette and all non-colour tokens. */
export function presetCssVariables(theme: SiteTheme): string {
  const t = SITE_THEME_PRESETS[resolveThemePreset(theme)];
  return [
    `--hk-font-display: ${t.fontDisplay};`,
    `--hk-font-body: ${t.fontBody};`,
    `--hk-display-weight: ${t.displayWeight};`,
    `--hk-display-tracking: ${t.displayTracking};`,
    `--hk-radius: ${t.radius};`,
    `--hk-btn-radius: ${t.buttonRadius};`,
    `--hk-border: ${t.borderWidth};`,
    `--hk-shadow: ${t.shadow};`,
    `--hk-shadow-hover: ${t.shadowHover};`,
    paletteVars(t.light, t.paperTint, t.line),
  ].join(' ');
}

/** CSS declarations for dark mode. */
export function presetDarkCssVariables(theme: SiteTheme): string {
  const t = SITE_THEME_PRESETS[resolveThemePreset(theme)];
  return paletteVars(t.dark, Math.max(t.paperTint, 6), t.line);
}
