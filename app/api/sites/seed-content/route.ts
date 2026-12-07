import { buildSiteContentForOrg } from '@/lib/sites-product/org-seed';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orgSlug = url.searchParams.get('orgSlug');
  const subdomain = url.searchParams.get('subdomain') ?? orgSlug ?? 'site';
  if (!orgSlug) {
    return NextResponse.json({ error: 'orgSlug required' }, { status: 400 });
  }
  const content = buildSiteContentForOrg(orgSlug, subdomain);
  return NextResponse.json(content);
}
