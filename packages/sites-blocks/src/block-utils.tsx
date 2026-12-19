import type { SiteContent, SiteDesign } from '@haalarikone/sites-shared';
import { isPastEvent, resolveDesign } from '@haalarikone/sites-shared';
import { useSiteBlocks } from './context';
import { siteColorTokens } from './contrast';
import { OrgArtFallback } from './visual-fallbacks';

export type EventItem = SiteContent['events'][number];

/** Upcoming events first (soonest first), then past events (most recent first). */
export function orderedEvents(site: SiteContent): EventItem[] {
  const now = new Date();
  const sorted = [...site.events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const upcoming = sorted.filter((e) => !isPastEvent(e.startsAt, now));
  const past = sorted.filter((e) => isPastEvent(e.startsAt, now)).reverse();
  return [...upcoming, ...past];
}

/** Grid columns that never leave an awkward empty column for 1–2 items. */
export function gridColsFor(count: number): string {
  if (count <= 1) return 'max-w-xl';
  if (count === 2) return 'sm:grid-cols-2';
  return 'sm:grid-cols-2 lg:grid-cols-3';
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

/** Photo with a brand-coloured backdrop, so slow or broken images never look empty. */
export function CoverImage({
  src,
  seed,
  className = '',
  imgClassName = '',
  label,
  alt,
}: {
  src?: string;
  seed: string;
  className?: string;
  imgClassName?: string;
  label?: string;
  /** Alt text; empty means decorative. */
  alt?: string;
}) {
  const { site } = useSiteBlocks();
  const accent = site.theme.accentHex ?? site.theme.primaryHex;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <OrgArtFallback
        seed={seed}
        primaryHex={site.theme.primaryHex}
        accentHex={accent}
        className="absolute inset-0 h-full w-full"
        label={src ? undefined : label}
      />
      {src ? (
        <img
          src={src}
          alt={alt ?? ''}
          loading="lazy"
          decoding="async"
          className={`hk-img relative h-full w-full object-cover ${imgClassName}`}
        />
      ) : null}
    </div>
  );
}

export function useDesign(): SiteDesign {
  const { site } = useSiteBlocks();
  return resolveDesign(site.theme);
}

export function useTokens() {
  const { site } = useSiteBlocks();
  return siteColorTokens(site.theme.primaryHex, site.theme.accentHex);
}
