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

/** Day number + short month (e.g. "4" / "syys") for calendar-style date badges. */
export function eventDateParts(
  iso: string,
  locale: SiteLocale,
  timeZone = 'Europe/Helsinki',
): { day: string; month: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: '–', month: '' };
  const day = date.toLocaleDateString(localeTag[locale], { day: 'numeric', timeZone });
  const month = date
    .toLocaleDateString(localeTag[locale], { month: 'short', timeZone })
    .replace(/\.$/, '')
    .replace(/kuuta$/, '');
  return { day: day.replace(/\D/g, ''), month };
}

/** True when the event started before `now`. */
export function isPastEvent(iso: string, now: Date = new Date()): boolean {
  const time = Date.parse(iso);
  return Number.isFinite(time) && time < now.getTime();
}
