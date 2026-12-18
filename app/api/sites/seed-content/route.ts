import { buildSiteContentForOrg } from '@/lib/sites-product/org-seed';
import type { SiteThemePreset } from '@haalarikone/sites-shared';
import { siteDesignSchema, siteThemePresetSchema } from '@haalarikone/sites-shared';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orgSlug = url.searchParams.get('orgSlug');
  const subdomain = url.searchParams.get('subdomain') ?? orgSlug ?? 'site';
  const presetRaw = url.searchParams.get('preset');
  const presetParsed = siteThemePresetSchema.safeParse(presetRaw);
  const preset: SiteThemePreset = presetParsed.success ? presetParsed.data : 'bold';
  if (!orgSlug) {
    return NextResponse.json({ error: 'orgSlug required' }, { status: 400 });
  }
  const content = buildSiteContentForOrg(orgSlug, subdomain, preset);
  const design = siteDesignSchema.safeParse(url.searchParams.get('design'));
  if (design.success) content.theme.design = design.data;
  return NextResponse.json(content);
}
