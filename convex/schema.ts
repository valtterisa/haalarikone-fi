import { authTables } from '@convex-dev/auth/server';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const planStatusValidator = v.union(
  v.literal('trial'),
  v.literal('active'),
  v.literal('past_due'),
);

export default defineSchema({
  ...authTables,

  sites: defineTable({
    userId: v.id('users'),
    orgSlug: v.string(),
    subdomain: v.string(),
    planStatus: planStatusValidator,
    contentJson: v.string(),
    logoStorageId: v.optional(v.id('_storage')),
    lastPublishedAt: v.optional(v.number()),
    publishOutputDir: v.optional(v.string()),
    lastBuildMessage: v.optional(v.string()),
    updatedAt: v.number(),
    createdAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_subdomain', ['subdomain']),

  sitePages: defineTable({
    siteId: v.id('sites'),
    key: v.string(),
    path: v.string(),
    navLabelFi: v.string(),
    navLabelEn: v.string(),
    navLabelSv: v.string(),
    sortOrder: v.number(),
  }).index('by_site', ['siteId']),

  siteBlocks: defineTable({
    siteId: v.id('sites'),
    pageId: v.id('sitePages'),
    blockId: v.string(),
    sortOrder: v.number(),
    type: v.string(),
    payloadJson: v.string(),
  })
    .index('by_page', ['pageId'])
    .index('by_site', ['siteId']),
});
