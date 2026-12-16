import { type NextFetchEvent, type NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { applyCloudflareHtmlVary, recordAgentTraffic } from '@/lib/ai-agent-traffic';
import { agentsideHandler } from '@/lib/agentside-config';
import { routing } from './i18n/routing';
import { resolveOverallLegacyRedirectPath } from './lib/overall-legacy-redirect';

const intlMiddleware = createMiddleware(routing);

/** Static discovery files (public/); skip i18n + Agentside negotiation. */
const STATIC_DISCOVERY = /^\/(?:llms(?:-full)?\.txt)$/;

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  if (STATIC_DISCOVERY.test(request.nextUrl.pathname)) {
    event.waitUntil(recordAgentTraffic(request, new Response(null, { status: 200 })));
    return NextResponse.next();
  }

  const legacyTarget = resolveOverallLegacyRedirectPath(request.nextUrl.pathname);
  if (legacyTarget) {
    const url = request.nextUrl.clone();
    url.pathname = legacyTarget;
    const redirect = NextResponse.redirect(url, 308);
    event.waitUntil(recordAgentTraffic(request, redirect));
    return redirect;
  }

  const response = await agentsideHandler.handle(request, async () => {
    return intlMiddleware(request);
  });

  const markdown =
    (response.headers.get('content-type') ?? '').includes('markdown') && response.ok;

  const outHeaders = new Headers(response.headers);
  if (response.ok) {
    applyCloudflareHtmlVary(outHeaders, markdown);
  }

  const out = new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: outHeaders,
  });

  event.waitUntil(recordAgentTraffic(request, out));

  return out;
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|.*\\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|wav|pdf|zip)$).*)',
  ],
};