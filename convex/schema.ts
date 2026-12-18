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
    /** Latest published snapshot in `siteVersions`; the renderer serves this. */
    publishedVersion: v.optional(v.number()),
    /** Optional own domain, e.g. `serveri.fi`, served once `customDomainStatus` is active. */
    customDomain: v.optional(v.string()),
    customDomainStatus: v.optional(
      v.union(v.literal('pending'), v.literal('active'), v.literal('error')),
    ),
    customDomainMessage: v.optional(v.string()),
    publishOutputDir: v.optional(v.string()),
    lastBuildMessage: v.optional(v.string()),
    updatedAt: v.number(),
    createdAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_subdomain', ['subdomain'])
    .index('by_custom_domain', ['customDomain']),

  /** Immutable published snapshots. Publishing = insert + bump `sites.publishedVersion`. */
  siteVersions: defineTable({
    siteId: v.id('sites'),
    version: v.number(),
    contentJson: v.string(),
    publishedAt: v.number(),
    publishedBy: v.id('users'),
  }).index('by_site_version', ['siteId', 'version']),

  /** Deprecated: normalized mirror of contentJson. Nothing reads it; no longer written. */
  sitePages: defineTable({
    siteId: v.id('sites'),
    key: v.string(),
    path: v.string(),
    navLabelFi: v.string(),
    navLabelEn: v.string(),
    navLabelSv: v.string(),
    sortOrder: v.number(),
  }).index('by_site', ['siteId']),

  /** Deprecated, see sitePages. */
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
