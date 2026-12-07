# Haalarikone Sites

Marketing landing page: `/sites` (localized via next-intl).

Dashboard: `/sites-dashboard` (Convex Auth + Convex data; no next-intl).

Published org sites: **static Astro** output under `var/sites-dist/<subdomain>/`, served locally at `/sites-preview/<subdomain>/` and deployable to **Cloudflare Pages**. Published sites do **not** call Convex at runtime.

## Architecture

| Layer                         | Role                                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Next.js (this repo)**       | Marketing, dashboard UI, local static preview route, org seed API (`/api/sites/seed-content`) using `data/overall_data.json` + branding                                  |
| **Convex**                    | Users (Convex Auth), sites, normalized `sitePages` / `siteBlocks`, plan status, file storage for uploaded logos, actions that run Astro build + optional Wrangler deploy |
| **`packages/sites-shared`**   | Zod content model + default IA (mirrors [serveriry.fi](https://serveriry.fi) structure, not content)                                                                     |
| **`packages/sites-template`** | Astro static site generator consuming `SITE_CONTENT_PATH` at build time                                                                                                  |

### Publish flow

1. Dashboard calls Convex mutations `requestPreviewBuild` or `requestPublish`.
2. Convex schedules `internal.sites.publish.runPreviewBuild` / `runPublishBuild` (**Node action**).
3. Action loads `contentJson`, writes `var/sites-work/<subdomain>/content.json`, runs `pnpm --dir packages/sites-template build`.
4. Output: `var/sites-dist/<subdomain>/`.
5. If `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` are set on the **Convex action environment**, runs `wrangler pages deploy`; otherwise skips with a log message.

## Local development (real Convex, not mocks)

Terminal 1 — Convex open-source local backend:

```bash
npx convex dev
```

On first run, Convex creates a local deployment and writes `NEXT_PUBLIC_CONVEX_URL` to `.env.local`.

Configure Convex Auth keys (once per deployment):

```bash
npx @convex-dev/auth --web-server-url http://127.0.0.1:3000
```

This sets `SITE_URL`, `JWT_PRIVATE_KEY`, and `JWKS` on the deployment.

Terminal 2 — set action env (once per local deployment):

```bash
npx convex env set SITES_REPO_ROOT "$(pwd)"
```

Terminal 3 — Next.js:

```bash
pnpm dev
```

Create an account at `/sites-dashboard/signup`, create a site (e.g. org **serveri**), **Build preview**, then open `/sites-preview/<subdomain>/`.

Optional: install Astro template deps first:

```bash
pnpm install --dir packages/sites-template
```

## Environment variables

### Next.js (`.env.local`)

| Variable                 | Purpose                                        |
| ------------------------ | ---------------------------------------------- |
| `NEXT_PUBLIC_CONVEX_URL` | Convex deployment URL (set by `convex dev`)    |
| `CONVEX_DEPLOYMENT`      | Deployment name (set by `convex dev`)          |
| `NEXT_PUBLIC_SITE_URL`   | Existing Haalarikone canonical URL (marketing) |

### Convex (dashboard + actions)

Set via `npx convex env set` (cloud) or `convex env set` while `convex dev --local` is running:

| Variable                   | Purpose                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `SITES_REPO_ROOT`          | **Required for build actions.** Absolute path to this git repo on the machine running Node actions (local backend: your laptop). |
| `CLOUDFLARE_ACCOUNT_ID`    | Optional; enables real Pages deploy from publish action                                                                          |
| `CLOUDFLARE_API_TOKEN`     | Optional; Wrangler API token with Pages edit                                                                                     |
| `CLOUDFLARE_PAGES_PROJECT` | Optional; defaults to `hk-sites-<subdomain>`                                                                                     |
| `CONVEX_SITE_URL`          | Used by Convex Auth (set automatically in cloud; for local see Convex Auth docs)                                                 |

### Cloudflare (production, Valtteri)

- Cloudflare account with **Pages** enabled (free tier).
- API token with Pages deploy permissions.
- Optional: custom domains per org (not automated in this PR).

## Payment

`activatePlan` mutation is a **stub** (sets `planStatus: active`). TODO(Valtteri): Stripe or invoice webhook.

## Interest email (marketing CTAs)

`lib/sites-config.ts` — `SITES_CONTACT_EMAIL` (TODO for production address).

## MCP

Not implemented in this PR (per scope).
