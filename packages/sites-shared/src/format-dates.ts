import type { SiteLocale } from './site-content';

const localeTag: Record<SiteLocale, string> = {
  fi: 'fi-FI',
  en: 'en-GB',
  sv: 'sv-SE',
};

/** Human-readable event datetime without seconds (fi uses “klo”). */
export function formatEventDateTime(
  iso: string,
  locale: SiteLocale,
  timeZone = 'Europe/Helsinki',
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const datePart = date.toLocaleDateString(localeTag[locale], {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone,
  });

  const timePart = date.toLocaleTimeString(localeTag[locale], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  });

  if (locale === 'fi') {
    return `${datePart} klo ${timePart}`;
  }
  if (locale === 'sv') {
    return `${datePart} kl. ${timePart}`;
  }
  return `${datePart}, ${timePart}`;
}

export function formatNewsDate(
  isoDate: string,
  locale: SiteLocale,
  timeZone = 'Europe/Helsinki',
): string {
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(localeTag[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  });
}
