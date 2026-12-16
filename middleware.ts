import { AI_AGENT_USER_AGENT, trackAgents } from '@databuddy/sdk/agents';
import { type NextFetchEvent, type NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { trackAiAgentRequest } from '@/lib/ai-agent-traffic';
import { agentsideHandler } from '@/lib/agentside-config';
import { routing } from './i18n/routing';
import { resolveOverallLegacyRedirectPath } from './lib/overall-legacy-redirect';

const intlMiddleware = createMiddleware(routing);

/** Static discovery files (public/); skip i18n + Agentside negotiation. */
const STATIC_DISCOVERY = /^\/(?:llms(?:-full)?\.txt)$/;

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  if (STATIC_DISCOVERY.test(request.nextUrl.pathname)) {
    event.waitUntil(trackAgents(request));
    return NextResponse.next();
  }

  const response = await agentsideHandler.handle(request, async () => {
    const target = resolveOverallLegacyRedirectPath(request.nextUrl.pathname);
    if (target) {
      const url = request.nextUrl.clone();
      url.pathname = target;
      return NextResponse.redirect(url, 308);
    }
    return intlMiddleware(request);
  });

  const userAgent = request.headers.get('user-agent') ?? '';
  const markdown = (response.headers.get('content-type') ?? '').includes('markdown') && response.ok;
  const htmlFallback = !markdown && AI_AGENT_USER_AGENT.test(userAgent.slice(0, 512));

  const outHeaders = new Headers(response.headers);
  if (!markdown && response.ok) {
    const vary = outHeaders.get('Vary');
    const needsAccept = !vary || (!vary.toLowerCase().includes('accept') && !vary.includes('*'));
    if (needsAccept) {
      outHeaders.set('Vary', vary ? `${vary}, Accept, User-Agent` : 'Accept, User-Agent');
    }
  }

  const out = new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: outHeaders,
  });

  event.waitUntil(trackAiAgentRequest(request, out, { htmlFallback }));

  return out;
}

export const config = {
  matcher: [
    '/((?!api|_next|_vercel|.*\\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|wav|pdf|zip)$).*)',
  ],
};
