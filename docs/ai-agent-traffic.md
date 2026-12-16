# AI agent traffic (Databuddy + Agentside)

## How recording works

`middleware.ts` calls **`recordAgentTraffic()` once** per request (not `trackAgents()` + a second POST). It uses the same endpoint as the SDK: `POST {DATABUDDY_AI_TRAFFIC_URL}/ai-traffic` (default `https://basket.databuddy.cc`).

Documented Databuddy fields: `websiteId`, `path`, `host`, `userAgent`, `accept`, `referrer`, `signatureAgent`, **`format`** (`markdown` | `llms` | `html`). See [AI traffic SDK docs](https://www.databuddy.cc/docs/sdk/ai-agents) and SQL table `analytics.ai_traffic_spans`.

We **override `format` from the response** when `Content-Type` is markdown (e.g. GPTBot on `/` counts as markdown). Extra keys `servedAs` and `agentsideVariant` are sent but **are not documented** in the SQL schema — assume they may be dropped; use `format` in Databuddy and Workers logs for fallbacks.

## Workers observability (`html_fallback`)

```json
{
  "event": "haalarikone.agentside",
  "servedAs": "html_fallback",
  "path": "/…",
  "userAgent": "…",
  "format": "html"
}
```

## Prove payloads locally

```bash
pnpm exec tsx scripts/prove-ai-agent-traffic.mts
```

## Dashboard

https://app.databuddy.cc/public/Uu3N9TuBuUAa3wAS4pHNw → AI traffic.

## Local Agentside

`NEXT_PUBLIC_SITE_URL=http://localhost:3000` (or your preview URL) so `fromHtml()` fetches the same host.

## Cloudflare `Vary`

HTML responses use **`Vary: Accept` only** (no `User-Agent`) to avoid cache fragmentation; see PR #49. Agentside negotiates by UA inside the Worker.
