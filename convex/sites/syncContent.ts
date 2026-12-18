import { siteContentSchema, type SiteContent } from '@haalarikone/sites-shared';

export function parseSiteContent(raw: string): SiteContent {
  return siteContentSchema.parse(JSON.parse(raw));
}
