import {
  AI_AGENT_USER_AGENT,
  classifyServedAs,
  databuddyFormatForHit,
  readAgentHit,
  type ServedAs,
} from '@/lib/databuddy-agent-hit';

const DEFAULT_API_URL = 'https://basket.databuddy.cc';
const DEFAULT_TIMEOUT_MS = 3000;
const DEDUPE_MS = 500;

/** Collapse Agentside fromHtml sub-fetches that replay the same agent UA with a locale prefix. */
let lastDedupeKey = '';
let lastDedupeAt = 0;

export function canonicalAgentPath(path: string): string {
  const match = /^\/(fi|en|sv)(?=\/|$)(\/.*)?$/.exec(path);
  if (!match) {
    return path;
  }
  return match[2] || '/';
}

function shouldRecordHit(path: string, userAgent: string): boolean {
  const key = `${canonicalAgentPath(path)}\0${userAgent}`;
  const now = Date.now();
  if (key === lastDedupeKey && now - lastDedupeAt < DEDUPE_MS) {
    return false;
  }
  lastDedupeKey = key;
  lastDedupeAt = now;
  return true;
}

export type { ServedAs };

export function aiTrafficApiUrl(): string {
  const base = process.env.DATABUDDY_AI_TRAFFIC_URL ?? DEFAULT_API_URL;
  return base.replace(/\/+$/, '');
}

function websiteId(): string | undefined {
  return process.env.DATABUDDY_WEBSITE_ID ?? process.env.NEXT_PUBLIC_DATABUDDY_CLIENT_ID;
}

/** Agentside `fromHtml()` sub-fetches; must not double-count in AI traffic. */
export function isAgentsideInternalFetch(request: Request): boolean {
  if (request.headers.has('x-agentside-fetch')) {
    return true;
  }
  const ua = (request.headers.get('user-agent') ?? '').trim();
  return ua === 'agentside' || ua.startsWith('agentside/');
}

export function buildAiTrafficPayload(
  request: Request,
  response: Response,
  websiteIdOverride?: string,
): Record<string, unknown> | null {
  if (isAgentsideInternalFetch(request)) {
    return null;
  }

  const id = websiteIdOverride ?? websiteId();
  if (!id) {
    return null;
  }

  const hit = readAgentHit(request, id, AI_AGENT_USER_AGENT);
  if (!hit) {
    return null;
  }

  if (!shouldRecordHit(hit.path, hit.userAgent)) {
    return null;
  }

  const servedAs = classifyServedAs(request, response, AI_AGENT_USER_AGENT);
  const format = databuddyFormatForHit(hit, response);

  return {
    ...hit,
    format,
    servedAs,
    agentsideVariant: response.headers.get('x-agentside-variant') ?? undefined,
  };
}

function logAgentsideFallback(payload: Record<string, unknown>): void {
  if (payload.servedAs !== 'html_fallback') {
    return;
  }
  console.log(
    JSON.stringify({
      event: 'haalarikone.agentside',
      servedAs: 'html_fallback',
      path: payload.path,
      userAgent: payload.userAgent,
      format: payload.format,
    }),
  );
}

/**
 * Records at most one `/ai-traffic` row per qualifying agent request (same endpoint as `trackAgents`).
 * Databuddy's SQL schema documents `format` (markdown | llms | html) — not `servedAs` / `agentsideVariant`;
 * those extra keys may be ignored by ingestion. We set `format` from the response when we served markdown.
 */
export async function recordAgentTraffic(
  request: Request,
  response: Response,
  options?: { apiUrl?: string; timeoutMs?: number; websiteId?: string },
): Promise<Record<string, unknown> | null> {
  const payload = buildAiTrafficPayload(request, response, options?.websiteId);
  if (!payload) {
    return null;
  }

  logAgentsideFallback(payload);

  try {
    const url = `${(options?.apiUrl ?? aiTrafficApiUrl()).replace(/\/+$/, '')}/ai-traffic`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(options?.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    });
  } catch {
    // Analytics must never break pages.
  }

  return payload;
}

/** Cloudflare: avoid Vary: User-Agent on HTML (cache fragmentation). Worker still negotiates by UA. */
export function applyCloudflareHtmlVary(headers: Headers, markdown: boolean): void {
  if (markdown) {
    const vary = headers.get('Vary');
    if (!vary?.toLowerCase().includes('accept')) {
      headers.set('Vary', vary ? `${vary}, Accept` : 'Accept');
    }
    return;
  }

  const vary = headers.get('Vary');
  if (!vary) {
    headers.set('Vary', 'Accept');
    return;
  }
  const parts = vary
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.toLowerCase() !== 'user-agent');
  if (!parts.some((part) => part.toLowerCase() === 'accept')) {
    parts.push('Accept');
  }
  headers.set('Vary', parts.join(', '));
}
