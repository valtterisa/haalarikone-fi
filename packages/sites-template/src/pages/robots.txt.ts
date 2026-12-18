import type { APIRoute } from 'astro';
import { buildRobotsTxt } from '@haalarikone/sites-shared';

export const GET: APIRoute = ({ locals }) =>
  new Response(buildRobotsTxt(locals.site, locals.seo), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
