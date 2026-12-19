import { internalQuery } from '../_generated/server';
import { v } from 'convex/values';
import { findSiteByHost, previewTokenFromHost, siteOrigin } from './hosting';

export const getBuildPayload = internalQuery({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await ctx.db.get(siteId);
    if (!site) {
      throw new Error('NOT_FOUND');
    }
    return {
      contentJson: site.contentJson,
      subdomain: site.subdomain,
      planStatus: site.planStatus,
      customDomain: site.customDomain,
    };
  },
});

/**
 * Host → what to render. Published sites give their live version; preview hosts
 * (`pv-<token>.<root>`) give `preview: true` and the draft is fetched by token.
 * Unpublished, unpaid, suspended or expired → null (404).
 */
export const resolveHost = internalQuery({
  args: { host: v.string() },
  handler: async (ctx, { host }) => {
    const token = previewTokenFromHost(host);
    if (token) {
      const site = await ctx.db
        .query('sites')
        .withIndex('by_preview_token', (q) => q.eq('previewToken', token))
        .unique();
      if (!site || site.verification === 'suspended') return null;
      if ((site.previewTokenExpiresAt ?? 0) < Date.now()) return null;
      return {
        siteId: site._id,
        version: 0,
        origin: `https://${host}`,
        noindex: true,
        preview: true,
        revision: site.draftRevision ?? 0,
      };
    }
    const site = await findSiteByHost(ctx, host);
    if (!site || !site.publishedVersion || site.planStatus === 'past_due') return null;
    if (site.verification === 'suspended') return null;
    return {
      siteId: site._id,
      version: site.publishedVersion,
      origin: siteOrigin(site),
      noindex: false,
      preview: false,
      revision: 0,
    };
  },
});

/** Current draft for a valid preview token (never cached by the renderer). */
export const getDraftByPreviewToken = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    if (!/^[a-z0-9]{20,40}$/.test(token)) return null;
    const site = await ctx.db
      .query('sites')
      .withIndex('by_preview_token', (q) => q.eq('previewToken', token))
      .unique();
    if (!site || site.verification === 'suspended') return null;
    if ((site.previewTokenExpiresAt ?? 0) < Date.now()) return null;
    return site.contentJson;
  },
});

export const getSnapshot = internalQuery({
  args: { siteId: v.string(), version: v.number() },
  handler: async (ctx, { siteId, version }) => {
    const id = ctx.db.normalizeId('sites', siteId);
    if (!id) return null;
    // Only published sites expose snapshots (unpublished drafts/history stay private).
    const site = await ctx.db.get(id);
    if (!site?.publishedVersion || version > site.publishedVersion) return null;
    if (site.verification === 'suspended') return null;
    const row = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', id).eq('version', version))
      .unique();
    return row?.contentJson ?? null;
  },
});
