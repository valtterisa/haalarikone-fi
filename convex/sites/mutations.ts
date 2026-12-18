import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { internal } from '../_generated/api';
import { parseSiteContent, replacePagesAndBlocks } from './syncContent';
import { requireOwnedSite, requireUserId } from './access';

export const createSite = mutation({
  args: {
    orgSlug: v.string(),
    subdomain: v.string(),
    contentJson: v.string(),
  },
  handler: async (ctx, { orgSlug, subdomain, contentJson }) => {
    const userId = await requireUserId(ctx);
    const content = parseSiteContent(contentJson);
    const cleanSubdomain = subdomain
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-');
    content.subdomain = cleanSubdomain;
    content.orgSlug = orgSlug.trim();

    const existing = await ctx.db
      .query('sites')
      .withIndex('by_subdomain', (q) => q.eq('subdomain', cleanSubdomain))
      .first();
    if (existing) {
      throw new Error('SUBDOMAIN_TAKEN');
    }

    const now = Date.now();
    const siteId = await ctx.db.insert('sites', {
      userId,
      orgSlug: content.orgSlug,
      subdomain: cleanSubdomain,
      planStatus: 'trial',
      contentJson: JSON.stringify(content),
      updatedAt: now,
      createdAt: now,
    });

    await replacePagesAndBlocks(ctx, siteId, content);
    return siteId;
  },
});

export const saveSiteContent = mutation({
  args: {
    siteId: v.id('sites'),
    contentJson: v.string(),
  },
  handler: async (ctx, { siteId, contentJson }) => {
    await requireOwnedSite(ctx, siteId);
    const content = parseSiteContent(contentJson);

    await ctx.db.patch(siteId, {
      contentJson: JSON.stringify(content),
      subdomain: content.subdomain,
      updatedAt: Date.now(),
    });

    await replacePagesAndBlocks(ctx, siteId, content);
  },
});

export const activatePlan = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireOwnedSite(ctx, siteId);
    // TODO(Valtteri): Replace with real payment confirmation via Stripe/invoice webhook.
    await ctx.db.patch(siteId, {
      planStatus: 'active',
      updatedAt: Date.now(),
    });
  },
});

export const generateLogoUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUserId(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const attachLogoToSite = mutation({
  args: {
    siteId: v.id('sites'),
    storageId: v.id('_storage'),
  },
  handler: async (ctx, { siteId, storageId }) => {
    await requireOwnedSite(ctx, siteId);
    const url = await ctx.storage.getUrl(storageId);
    const site = await ctx.db.get(siteId);
    if (!site) throw new Error('NOT_FOUND');
    const content = parseSiteContent(site.contentJson);
    if (url) {
      content.theme.logoUrl = url;
    }
    await ctx.db.patch(siteId, {
      logoStorageId: storageId,
      contentJson: JSON.stringify(content),
      updatedAt: Date.now(),
    });
    await replacePagesAndBlocks(ctx, siteId, content);
  },
});

export const requestPreviewBuild = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireOwnedSite(ctx, siteId);
    await ctx.scheduler.runAfter(0, internal.sites.publish.runPreviewBuild, { siteId });
  },
});

export const requestPublish = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await requireOwnedSite(ctx, siteId);
    if (site.planStatus !== 'active') {
      throw new Error('PLAN_INACTIVE');
    }
    await ctx.scheduler.runAfter(0, internal.sites.publish.runPublishBuild, { siteId });
  },
});
