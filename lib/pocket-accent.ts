import type { Locale } from '@/lib/slug-translations';

export type PocketAccent = {
  bodyColor: string;
  pocketColors: string[];
};

type ColorForms = {
  /** CSS / hex token as stored in overall metadata */
  token: string;
  fi: { partitivePlural: string; adessivePlural: string };
  en: { adjective: string };
  sv: { adjective: string };
};

/**
 * Corner-pocket designs use `linear-gradient(to top right, BODY ~80%, ACCENT ~81%)`.
 * Half/half splits use `120deg` and are not pockets.
 */
const TOP_RIGHT_GRADIENT = /linear-gradient\(\s*to\s+top\s+right\s*,\s*([^)]+)\)/i;

const COLOR_FORMS: ColorForms[] = [
  {
    token: 'black',
    fi: { partitivePlural: 'mustia', adessivePlural: 'mustilla' },
    en: { adjective: 'black' },
    sv: { adjective: 'svarta' },
  },
  {
    token: 'white',
    fi: { partitivePlural: 'valkoisia', adessivePlural: 'valkoisilla' },
    en: { adjective: 'white' },
    sv: { adjective: 'vita' },
  },
  {
    token: 'blue',
    fi: { partitivePlural: 'sinisiä', adessivePlural: 'sinisillä' },
    en: { adjective: 'blue' },
    sv: { adjective: 'blå' },
  },
  {
    token: 'navy',
    fi: { partitivePlural: 'tummansinisiä', adessivePlural: 'tummansinisillä' },
    en: { adjective: 'navy' },
    sv: { adjective: 'marinblå' },
  },
  {
    token: 'red',
    fi: { partitivePlural: 'punaisia', adessivePlural: 'punaisilla' },
    en: { adjective: 'red' },
    sv: { adjective: 'röda' },
  },
  {
    token: 'darkred',
    fi: { partitivePlural: 'tummanpunaisia', adessivePlural: 'tummanpunaisilla' },
    en: { adjective: 'dark red' },
    sv: { adjective: 'mörkröda' },
  },
  {
    token: 'yellow',
    fi: { partitivePlural: 'keltaisia', adessivePlural: 'keltaisilla' },
    en: { adjective: 'yellow' },
    sv: { adjective: 'gula' },
  },
  {
    token: 'deeppink',
    fi: { partitivePlural: 'pinkkejä', adessivePlural: 'pinkeillä' },
    en: { adjective: 'pink' },
    sv: { adjective: 'rosa' },
  },
  {
    token: 'darkorange',
    fi: { partitivePlural: 'oransseja', adessivePlural: 'oransseilla' },
    en: { adjective: 'orange' },
    sv: { adjective: 'orange' },
  },
  {
    token: 'indigo',
    fi: { partitivePlural: 'indigonvärisiä', adessivePlural: 'indigonvärisillä' },
    en: { adjective: 'indigo' },
    sv: { adjective: 'indigo' },
  },
  {
    token: 'lime',
    fi: { partitivePlural: 'limenvihreitä', adessivePlural: 'limenvihreillä' },
    en: { adjective: 'lime' },
    sv: { adjective: 'limegröna' },
  },
  {
    token: 'lightcoral',
    fi: { partitivePlural: 'vaaleanpunaisia', adessivePlural: 'vaaleanpunaisilla' },
    en: { adjective: 'light pink' },
    sv: { adjective: 'ljusrosa' },
  },
  {
    token: 'lightgrey',
    fi: { partitivePlural: 'vaaleanharmaita', adessivePlural: 'vaaleanharmailla' },
    en: { adjective: 'light grey' },
    sv: { adjective: 'ljusgrå' },
  },
  {
    token: 'violet',
    fi: { partitivePlural: 'violetteja', adessivePlural: 'violeteilla' },
    en: { adjective: 'violet' },
    sv: { adjective: 'violetta' },
  },
  {
    token: 'orange',
    fi: { partitivePlural: 'oransseja', adessivePlural: 'oransseilla' },
    en: { adjective: 'orange' },
    sv: { adjective: 'orange' },
  },
  {
    token: '#14780a',
    fi: { partitivePlural: 'vihreitä', adessivePlural: 'vihreillä' },
    en: { adjective: 'green' },
    sv: { adjective: 'gröna' },
  },
  {
    token: '#4b780a',
    fi: { partitivePlural: 'metsänvihreitä', adessivePlural: 'metsänvihreillä' },
    en: { adjective: 'forest green' },
    sv: { adjective: 'skoggröna' },
  },
  {
    token: '#272727',
    fi: { partitivePlural: 'tummanharmaita', adessivePlural: 'tummanharmailla' },
    en: { adjective: 'dark grey' },
    sv: { adjective: 'mörkgrå' },
  },
  {
    token: '#ebc400',
    fi: { partitivePlural: 'keltaisia', adessivePlural: 'keltaisilla' },
    en: { adjective: 'yellow' },
    sv: { adjective: 'gula' },
  },
  {
    token: '#a064fa',
    fi: { partitivePlural: 'violetteja', adessivePlural: 'violeteilla' },
    en: { adjective: 'violet' },
    sv: { adjective: 'violetta' },
  },
];

const FORMS_BY_TOKEN = new Map(COLOR_FORMS.map((entry) => [entry.token, entry]));

function parseGradientStops(inner: string): string[] {
  const parts: string[] = [];
  let current = '';
  for (const char of inner) {
    if (char === ',') {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current.trim());

  return parts
    .map((part) => {
      const match = part.match(/^(#[0-9a-fA-F]{3,8}|[a-zA-Z]+)/);
      return match ? match[1].toLowerCase() : null;
    })
    .filter((token): token is string => Boolean(token));
}

export function parsePocketAccent(hex: string): PocketAccent | null {
  const match = hex.match(TOP_RIGHT_GRADIENT);
  if (!match) return null;

  const stops = parseGradientStops(match[1]);
  if (stops.length < 2) return null;

  const bodyColor = stops[0];
  const pocketColors = [...new Set(stops.slice(1).filter((color) => color !== bodyColor))];
  if (pocketColors.length === 0) return null;

  return { bodyColor, pocketColors };
}

function formsFor(token: string): ColorForms | null {
  return FORMS_BY_TOKEN.get(token.toLowerCase()) ?? null;
}

function joinList(items: string[], locale: Locale): string {
  if (items.length === 1) return items[0];
  if (items.length === 2) {
    if (locale === 'fi') return `${items[0]} ja ${items[1]}`;
    if (locale === 'sv') return `${items[0]} och ${items[1]}`;
    return `${items[0]} and ${items[1]}`;
  }
  if (locale === 'fi') return `${items.slice(0, -1).join(', ')} ja ${items[items.length - 1]}`;
  if (locale === 'sv') return `${items.slice(0, -1).join(', ')} och ${items[items.length - 1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function pocketPhrase(accent: PocketAccent, locale: Locale): string | null {
  const body = formsFor(accent.bodyColor);
  const pockets = accent.pocketColors.map((token) => formsFor(token));
  if (!body || pockets.some((entry) => entry == null)) return null;

  const pocketForms = pockets as ColorForms[];

  if (locale === 'fi') {
    if (pocketForms.length >= 3) {
      return `${body.fi.partitivePlural} sateenkaarivärisillä taskuilla`;
    }
    const pocket = joinList(
      pocketForms.map((entry) => entry.fi.adessivePlural),
      'fi',
    );
    return `${body.fi.partitivePlural} ${pocket} taskuilla`;
  }

  if (locale === 'sv') {
    if (pocketForms.length >= 3) {
      return `${body.sv.adjective} overalls med regnbågsfärgade fickor`;
    }
    const pocket = joinList(
      pocketForms.map((entry) => entry.sv.adjective),
      'sv',
    );
    return `${body.sv.adjective} overalls med ${pocket} fickor`;
  }

  if (pocketForms.length >= 3) {
    return `${body.en.adjective} overalls with rainbow pockets`;
  }
  const pocket = joinList(
    pocketForms.map((entry) => entry.en.adjective),
    'en',
  );
  return `${body.en.adjective} overalls with ${pocket} pockets`;
}

/** Short factual sentence used in About / SEO. */
export function formatPocketAccentSentence(hex: string, locale: Locale): string | null {
  const accent = parsePocketAccent(hex);
  if (!accent) return null;
  const phrase = pocketPhrase(accent, locale);
  if (!phrase) return null;

  if (locale === 'fi') return `Opiskelijahaalarit ovat ${phrase}.`;
  if (locale === 'sv') return `Medlemmarna bär ${phrase}.`;
  return `Members wear ${phrase}.`;
}

const POCKET_MENTION = /\b(taskuilla|taskut|pockets?|fickor|fickorna)\b/i;

export function descriptionMentionsPockets(description: string | null | undefined): boolean {
  return Boolean(description && POCKET_MENTION.test(description));
}

/** Append pocket sentence when missing from existing prose. */
export function withPocketAccentDescription(
  description: string | null | undefined,
  hex: string,
  locale: Locale,
): string | null {
  const pocketSentence = formatPocketAccentSentence(hex, locale);
  const base = description?.trim() || '';

  if (!pocketSentence) return base || null;
  if (descriptionMentionsPockets(base)) return base || null;
  if (!base) return pocketSentence;
  return `${base} ${pocketSentence}`;
}
