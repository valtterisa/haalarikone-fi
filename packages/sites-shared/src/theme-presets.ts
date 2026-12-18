import type { SiteTheme, SiteThemePreset } from './site-content';

export type PresetTokens = {
  id: SiteThemePreset;
  label: { fi: string; en: string; sv: string };
  description: { fi: string; en: string; sv: string };
  fontDisplay: string;
  fontBody: string;
  radius: string;
  shadow: string;
  heroStyle: 'fullBleed' | 'split' | 'patch';
};

export const SITE_THEME_PRESETS: Record<SiteThemePreset, PresetTokens> = {
  bold: {
    id: 'bold',
    label: { fi: 'Rohkea', en: 'Bold', sv: 'Djärv' },
    description: {
      fi: 'Iso typografia, täysvärinen hero ja voimakkaat kontrastit.',
      en: 'Oversized type, full-color hero, high contrast.',
      sv: 'Stor typografi, färgstark hero, hög kontrast.',
    },
    fontDisplay: '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif',
    fontBody: '"DM Sans Variable", "DM Sans", system-ui, sans-serif',
    radius: '0.9rem',
    shadow: '5px 5px 0 0 var(--ink, #16130f)',
    heroStyle: 'fullBleed',
  },
  editorial: {
    id: 'editorial',
    label: { fi: 'Editoriaali', en: 'Editorial', sv: 'Redaktionell' },
    description: {
      fi: 'Siisti grid, serif-otsikot ja rauhallinen rytmi.',
      en: 'Clean grids, serif headlines, calm rhythm.',
      sv: 'Ren layout, serif-rubriker, lugn rytm.',
    },
    fontDisplay: '"Fraunces Variable", Fraunces, ui-serif, Georgia, serif',
    fontBody: '"DM Sans Variable", "DM Sans", system-ui, sans-serif',
    radius: '0.5rem',
    shadow: '4px 4px 0 0 var(--ink, #16130f)',
    heroStyle: 'split',
  },
  playful: {
    id: 'playful',
    label: { fi: 'Hauska', en: 'Playful', sv: 'Lekfull' },
    description: {
      fi: 'Laatikkomainen “haalari-patch” -henki, pyöreät kulmat ja väripalikat.',
      en: 'Patchwork student-club vibe, rounded blocks and color chips.',
      sv: 'Patch-känsla, rundade block och färgplattor.',
    },
    fontDisplay: '"Syne Variable", Syne, ui-sans-serif',
    fontBody: '"Nunito Variable", Nunito, system-ui, sans-serif',
    radius: '1.5rem',
    shadow: '6px 6px 0 0 var(--ink, #16130f)',
    heroStyle: 'patch',
  },
};

export function resolveThemePreset(theme: SiteTheme): SiteThemePreset {
  return theme.preset ?? 'bold';
}

export function presetCssVariables(theme: SiteTheme): string {
  const preset = SITE_THEME_PRESETS[resolveThemePreset(theme)];
  return `
    --hk-font-display: ${preset.fontDisplay};
    --hk-font-body: ${preset.fontBody};
    --hk-radius: ${preset.radius};
    --hk-shadow: ${preset.shadow};
  `;
}
