import { describe, expect, it } from 'vitest';
import {
  addCustomPage,
  createDefaultSiteContent,
  duplicatePage,
  listRoutes,
  movePage,
  normalizePagePath,
  pagePathError,
  removePage,
  resolveRoute,
  siteContentSchema,
  slugify,
  validatePagePaths,
} from '@haalarikone/sites-shared';

const base = () =>
  createDefaultSiteContent({
    orgSlug: 'testi',
    subdomain: 'testi',
    orgName: { fi: 'Testi ry', en: 'Testi ry', sv: 'Testi ry' },
    primaryHex: '#ff0000',
  });

describe('page operations', () => {
  it('slugifies Finnish text', () => {
    expect(slugify('Vuosijuhlat 2027!')).toBe('vuosijuhlat-2027');
    expect(normalizePagePath('/Tietoa meistä/ Säännöt ')).toBe('/tietoa-meista/saannot');
    expect(normalizePagePath('')).toBe('/');
  });

  it('adds a routable custom page with a unique path', () => {
    const { site, key } = addCustomPage(base(), 'Vuosijuhlat', 'info');
    const again = addCustomPage(site, 'Vuosijuhlat');
    const page = again.site.pages.find((p) => p.key === key)!;
    const page2 = again.site.pages.find((p) => p.key === again.key)!;
    expect(page.path).toBe('/vuosijuhlat');
    expect(page2.path).toBe('/vuosijuhlat-2');
    expect(() => siteContentSchema.parse(again.site)).not.toThrow();
    expect(validatePagePaths(again.site)).toEqual([]);
    expect(resolveRoute(again.site, '/vuosijuhlat/')).toMatchObject({
      kind: 'page',
      path: '/vuosijuhlat',
    });
    expect(listRoutes(again.site).some((r) => r.urlPath === '/vuosijuhlat-2/')).toBe(true);
  });

  it('validates paths in Finnish', () => {
    const site = base();
    expect(pagePathError(site, 'x', '/events/foo')).toMatch(/varattu/);
    expect(pagePathError(site, 'x', '/en/foo')).toMatch(/kielikoodilla/);
    expect(pagePathError(site, 'x', '/Foo')).toMatch(/pieniä/);
    const taken = site.pages.find((p) => p.key !== 'home')!;
    expect(pagePathError(site, 'x', taken.path)).toMatch(/käytössä/);
    expect(pagePathError(site, taken.key, taken.path)).toBeNull();
  });

  it('keeps home first and undeletable', () => {
    const site = base();
    expect(removePage(site, 'home')).toBe(site);
    const second = site.pages[1].key;
    expect(movePage(site, second, -1)).toBe(site);
    const moved = movePage(site, second, 1);
    expect(moved.pages[2].key).toBe(second);
  });

  it('duplicates a page with fresh block ids and a hidden nav', () => {
    const site = base();
    const src = site.pages[1];
    const { site: next, key } = duplicatePage(site, src.key);
    const copy = next.pages.find((p) => p.key === key)!;
    expect(copy.nav).toBe('none');
    expect(copy.path).not.toBe(src.path);
    expect(copy.blocks.map((b) => b.id)).not.toEqual(src.blocks.map((b) => b.id));
    expect(validatePagePaths(next)).toEqual([]);
  });
});
