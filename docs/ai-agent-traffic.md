# AI agent traffic (Databuddy + Agentside)

## Verdict

Serving markdown twins via [Agentside](https://useagentside.com) is a **reasonable, low-risk experiment** for haalarikone.fi: the site already allows major AI crawlers in `robots.ts`, exposes `llms.txt` and structured FAQ data, and logs agent hits through Databuddy. There is **no public proof** that markdown alone increases citations in ChatGPT or Perplexity versus clean server-rendered HTML, but markdown reduces noise and token cost for crawlers that already fetch the site.

**SEO:** Agentside’s built-in agent list does not include `Googlebot` (only Google AI/training bots such as `Google-Extended`). Search crawlers should continue to receive HTML.

## Baseline (before Agentside markdown)

1. Open the public Databuddy dashboard: https://app.databuddy.cc/public/Uu3N9TuBuUAa3wAS4pHNw
2. Review **AI / agent traffic** (requests with AI user-agents). Middleware has called `trackAgents()` since before Agentside.

## After Agentside

The same dashboard receives enriched rows:

| Field                                     | Meaning                                                                                                                                                  |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `servedAs`                                | `markdown` when the response body was markdown; `html_fallback` when an agent was detected but HTML was served (twin missing or error); `html` otherwise |
| `agentsideVariant`                        | Agentside variant id (usually `control`) from response header `X-Agentside-Variant`                                                                      |
| `agentsideCached` / `agentsideDurationMs` | Set on successful markdown serves via `onServe`                                                                                                          |

Cloudflare **Workers observability** (enabled in `wrangler.jsonc`) can also filter logs by user-agent for a rough server-side baseline.

## Local debugging

Set `NEXT_PUBLIC_SITE_URL` to your dev origin (e.g. `http://localhost:3000`) so Agentside `fromHtml()` fetches the same host instead of production.

```bash
curl -sI -A 'GPTBot' http://localhost:3000/ | grep -i content-type
curl -sI -A 'Mozilla/5.0' http://localhost:3000/ | grep -i content-type
```
