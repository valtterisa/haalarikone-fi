import { AI_AGENT_USER_AGENT } from '@databuddy/sdk/agents';

export { AI_AGENT_USER_AGENT };

/**
 * `readAgentHit` / `contentFormat` are not exported from `@databuddy/sdk/agents` (v3.2.0).
 * This file mirrors `dist/agents/index.mjs` so we can set `format` from the response served.
 */

const ASSET_PATH =
  /^\/_next\/|\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|wav|pdf|zip)$/i;
const LLMS_TXT_PATH = /\/llms(-full)?\.txt$/i;
const MARKDOWN_PATH = /\.mdx?$/i;
const MARKDOWN_MEDIA_TYPE = /^\s*text\/(?:x-)?markdown\b/i;
const ZERO_QUALITY = /;\s*q\s*=\s*0(?:\.0{0,3})?\s*$/i;

export const MAX_AGENT_HEADER_LENGTH = 512;
export const MAX_REFERRER_LENGTH = 2048;

export type DatabuddyAgentFormat = 'markdown' | 'llms' | 'html';

export interface DatabuddyAgentHit {
  accept?: string;
  format: DatabuddyAgentFormat;
  host: string;
  path: string;
  referrer?: string;
  signatureAgent?: string;
  userAgent: string;
  websiteId: string;
}

function header(request: Request, name: string): string {
  return request.headers.get(name) ?? '';
}

function acceptsMarkdown(mediaRange: string): boolean {
  return MARKDOWN_MEDIA_TYPE.test(mediaRange) && !ZERO_QUALITY.test(mediaRange);
}

export function isAssetPath(pathname: string): boolean {
  return ASSET_PATH.test(pathname);
}

/** Request-time format (what the client asked for), per Databuddy docs. */
export function requestContentFormat(pathname: string, accept = ''): DatabuddyAgentFormat {
  if (LLMS_TXT_PATH.test(pathname)) {
    return 'llms';
  }
  return MARKDOWN_PATH.test(pathname) || accept.split(',').some(acceptsMarkdown)
    ? 'markdown'
    : 'html';
}

export function isMarkdownResponse(response: Response): boolean {
  const type = response.headers.get('content-type') ?? '';
  return /text\/(?:x-)?markdown/i.test(type);
}

export function isKnownAgentRequest(
  request: Request,
  agentPattern: RegExp = AI_AGENT_USER_AGENT,
): boolean {
  const method = request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    return false;
  }
  const userAgent = header(request, 'user-agent');
  const signatureAgent = header(request, 'signature-agent');
  const accept = header(request, 'accept');
  const isMarkdownFirstClient =
    acceptsMarkdown(accept.split(',')[0] ?? '') && !header(request, 'sec-fetch-mode');
  return signatureAgent !== '' || isMarkdownFirstClient || agentPattern.test(userAgent);
}

/** @see @databuddy/sdk 3.2.0 `readAgentHit` (private in package) */
export function readAgentHit(
  request: Request,
  websiteId: string,
  agentPattern: RegExp = AI_AGENT_USER_AGENT,
): DatabuddyAgentHit | null {
  if (!isKnownAgentRequest(request, agentPattern)) {
    return null;
  }

  const url = new URL(request.url);
  if (isAssetPath(url.pathname)) {
    return null;
  }

  const accept = header(request, 'accept').slice(0, MAX_AGENT_HEADER_LENGTH);
  const userAgent = header(request, 'user-agent').slice(0, MAX_AGENT_HEADER_LENGTH);

  return {
    accept: accept || undefined,
    format: requestContentFormat(url.pathname, accept),
    host:
      header(request, 'x-forwarded-host').split(',')[0]?.trim() ||
      header(request, 'host') ||
      url.host,
    path: url.pathname,
    referrer: header(request, 'referer').slice(0, MAX_REFERRER_LENGTH) || undefined,
    signatureAgent:
      header(request, 'signature-agent').slice(0, MAX_AGENT_HEADER_LENGTH) || undefined,
    userAgent,
    websiteId,
  };
}

/** Stored Databuddy `format`: use actual markdown body when we served a twin on a normal path. */
export function databuddyFormatForHit(
  hit: DatabuddyAgentHit,
  response: Response,
): DatabuddyAgentFormat {
  if (hit.format === 'llms') {
    return 'llms';
  }
  if (isMarkdownResponse(response)) {
    return 'markdown';
  }
  if (hit.format === 'markdown' && MARKDOWN_PATH.test(hit.path)) {
    return 'markdown';
  }
  return 'html';
}

export type ServedAs = 'markdown' | 'html' | 'html_fallback' | null;

/** Classifies how Agentside served the response (null = do not report to Databuddy). */
export function classifyServedAs(
  request: Request,
  response: Response,
  agentPattern: RegExp = AI_AGENT_USER_AGENT,
): ServedAs {
  if (!isKnownAgentRequest(request, agentPattern)) {
    return null;
  }
  if (response.status >= 300 && response.status < 400) {
    return 'html';
  }
  if (isMarkdownResponse(response)) {
    return 'markdown';
  }
  return 'html_fallback';
}