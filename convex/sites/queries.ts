import { query } from '../_generated/server';
import { v } from 'convex/values';
import { isAdminUser, requireSiteAccess, requireUserId } from './access';
import { siteOrigin, sitesRootDomain } from './hosting';

export const listMySites = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const owned = await ctx.db
      .query('sites')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();
    const memberships = await ctx.db
      .query('siteMembers')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();
    const shared = (await Promise.all(memberships.map((m) => ctx.db.get(m.siteId)))).filter(
      (s): s is NonNullable<typeof s> => s !== null,
    );
    return [
      ...owned.map((s) => ({ ...s, role: 'owner' as const })),
      ...shared.map((s) => ({ ...s, role: 'editor' as const })),
    ];
  },
});

export const getSite = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const { site, role, userId } = await requireSiteAccess(ctx, siteId);
    const versions = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', siteId))
      .order('desc')
      .take(20);
    return {
      site,
      /** Public address (custom domain once active, otherwise the subdomain). */
      origin: siteOrigin(site),
      subdomainOrigin: `https://${site.subdomain}.${sitesRootDomain()}`,
      cnameTarget: process.env.SITES_CNAME_TARGET ?? `sites.${sitesRootDomain()}`,
      versions: versions.map((v) => ({ version: v.version, publishedAt: v.publishedAt })),
      role,
      isAdmin: isAdminUser(userId),
      /** Sites from before verification existed count as verified. */
      verification: site.verification ?? 'verified',
      previewUrl:
        site.previewToken && (site.previewTokenExpiresAt ?? 0) > Date.now()
          ? `https://pv-${site.previewToken}.${sitesRootDomain()}/`
          : null,
    };
  },
});

export const getSiteContentJson = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const { site } = await requireSiteAccess(ctx, siteId);
    return site.contentJson;
  },
});

/**
 * Everything we store about a site, for the org to keep (offboarding / backups):
 * the draft, every published version and the member list.
 */
export const exportSite = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const { site } = await requireSiteAccess(ctx, siteId, 'owner');
    const versions = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', siteId))
      .collect();
    const members = await ctx.db
      .query('siteMembers')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    const emails = async (id: (typeof members)[number]['userId']) => (await ctx.db.get(id))?.email;
    return {
      format: 'haalarikone-sites-export@1',
      exportedAt: new Date().toISOString(),
      site: {
        subdomain: site.subdomain,
        orgSlug: site.orgSlug,
        customDomain: site.customDomain ?? null,
        createdAt: new Date(site.createdAt).toISOString(),
        owner: await emails(site.userId),
        members: await Promise.all(
          members.map(async (m) => ({ email: await emails(m.userId), role: m.role })),
        ),
      },
      draft: JSON.parse(site.contentJson) as unknown,
      versions: versions.map((v) => ({
        version: v.version,
        publishedAt: new Date(v.publishedAt).toISOString(),
        content: JSON.parse(v.contentJson) as unknown,
      })),
    };
  },
});
