import { describe, expect, it } from 'vitest';
import {
  createDefaultSiteContent,
  DEMO_MEDIA,
  emptyLocalized,
  isPastEvent,
  siteUsesDemoMedia,
} from '@haalarikone/sites-shared';

function seed(now?: Date) {
  return createDefaultSiteContent({
    orgSlug: 'demo',
    subdomain: 'demo',
    orgName: emptyLocalized('Demo ry'),
    primaryHex: '#14780a',
    now,
  });
}

describe('createDefaultSiteContent', () => {
  it('dates demo events in the future relative to creation time', () => {
    const now = new Date('2030-06-01T12:00:00Z');
    const site = seed(now);
    expect(site.events.length).toBeGreaterThan(0);
    for (const event of site.events) {
      expect(isPastEvent(event.startsAt, now)).toBe(false);
    }
  });

  it('does not use stock portraits for board members or real companies as sponsors', () => {
    const site = seed();
    expect(site.board.every((member) => !member.imageUrl)).toBe(true);
    expect(site.sponsors.every((s) => !s.href)).toBe(true);
  });
});

describe('siteUsesDemoMedia', () => {
  it('detects bundled demo photos and clears once replaced', () => {
    const site = seed();
    expect(siteUsesDemoMedia(site)).toBe(true);

    site.theme.heroImageUrl = '/uploads/own.jpg';
    for (const page of site.pages) {
      for (const block of page.blocks) {
        if (block.type === 'hero') block.imageUrl = '/uploads/own.jpg';
      }
    }
    for (const item of [...site.events, ...site.news]) item.coverImageUrl = undefined;
    expect(siteUsesDemoMedia(site)).toBe(false);
    expect(Object.values(DEMO_MEDIA)).not.toContain('/uploads/own.jpg');
  });
});
