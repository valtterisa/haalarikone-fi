/**
 * Mirrors @databuddy/sdk/agents readAgentHit / contentFormat (SDK 3.2.0).
 * Kept local so we can set `format` from the actual response body served.
 */

/** Same pattern as `@databuddy/sdk/agents` AI_AGENT_USER_AGENT (SDK 3.2.0). */
export const AI_AGENT_USER_AGENT =
  /Claude-User \(claude-code\/|Google-Gemini-CLI\/|Aider\/[\d.]+ \+https:\/\/aider\.chat|^Zed\/[\d.]+ \(|^opencode$|\bDevin\/\d|\bv0bot\b|Manus-User|GoogleOther|AISearchBot|CCBot|Applebot|omgili|ICC-Crawler|Diffbot\/|VelenPublicWebCrawler|Bytespider|Amazonbot|PetalBot|GPTBot|ChatGPT-User|YouBot|ImagesiftBot|PerplexityBot\/|[cC]laude(?:[bB]ot|-[Ww]eb)|Claude-User|Claude-SearchBot|AI2Bot\s|Ai2Bot-Dolma|FriendlyCrawler|Google-CloudVertexBot|[Mm]eta-[Ee]xternal[Aa]gent|meta-externalfetcher|OAI-SearchBot|Timpibot|webzio-extended|cohere-ai|iaskspider|img2dataset|TikTokSpider|Perplexity-?User|SBIntuitionsBot\/|Google-(?:GeminiNotebook|NotebookLM)|Google-Agent|Gemini-Deep-Research|anthropic-ai|MistralAI-User|MistralAI-Index|MistralAI-Training|DuckAssistBot|FirecrawlAgent|Cloudflare-(?:AI-Search|AutoRAG)|TavilyBot|ShapBot|ZanistaBot|kagi-fetcher|Brightbot|atlassian-bot|AzureAI-SearchBot|Amzn-SearchBot|Amzn-User|Amazon-Bedrock-AgentCore-Browser|Anomura\/|ApifyBot|Channel3Bot|imageSpider|laion-huggingface-processor|LinkupBot|PhindBot|Flyriverbot|crawl4ai|Mozilla-Tabstack|ExaSearchBot|KimiBot|Kimi-User|Kimi-SearchBot|Crawlspace/;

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

export function isKnownAgentRequest(request: Request, agentPattern: RegExp): boolean {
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

export function readAgentHit(
  request: Request,
  websiteId: string,
  agentPattern: RegExp,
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
  agentPattern: RegExp,
): ServedAs {
  if (!isKnownAgentRequest(request, agentPattern)) {
    return null;
  }
  if (isMarkdownResponse(response)) {
    return 'markdown';
  }
  return 'html_fallback';
}
