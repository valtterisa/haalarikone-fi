import type { APIRoute } from 'astro';
import { buildSitemapXml } from '@haalarikone/sites-shared';

export const GET: APIRoute = ({ locals }) =>
  new Response(buildSitemapXml(locals.site, locals.seo), {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
