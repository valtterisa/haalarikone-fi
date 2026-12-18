# Haalarikone Sites

Marketing landing page: `/sites` (localized via next-intl).

Dashboard: `/sites-dashboard` (Convex Auth + Convex data; no next-intl).

Published org sites: **one multi-tenant Astro renderer** (`packages/sites-template`, server mode) on Cloudflare Workers. It picks the org from the `Host` header and renders that org's published snapshot from Convex. Publishing is instant (no build). A static export of a single site is still available for local preview and as a fallback.

## Visual editor

We evaluated **Puck** (`@puckeditor/core`) vs. a custom builder. Puck provides drag-and-drop reorder, a component drawer (`+`), field sidebar, inline text editing, and desktop/mobile viewports with less maintenance than building our own.

**One render path:** `packages/sites-blocks` (React) implements every block and the site chrome. The dashboard Puck canvas renders those components directly; `packages/sites-template` uses the same components at Astro build time (`@astrojs/react`), so the editor WYSIWYG matches published HTML.

- **Pages** panel: add pages from templates (text, intro + CTA, gallery, FAQ, blank), reorder, duplicate, delete (home can't be deleted), choose menu placement (header / footer / hidden). Page order = menu order.
- **Page settings** (right panel when no block is selected): menu label, URL path (validated: no clashes, no `/en` `/sv` prefixes, `/events` and `/news` reserved), SEO title, meta description, share image, noindex, and a Google-style result preview.
- **Languages**: Finnish is always on; English and Swedish can be switched on per site. Only enabled languages are published, linked in the language menu and listed in hreflang/sitemap.
- fi/en/sv toggle edits the active language in stored `LocalizedString`s.
- Autosave to Convex (~0.9s debounce) via `saveSiteContent`.
- **Sisältö** tab for events, news, board, theme/design and other data not tied to a single block.

## Architecture

```
            drafts, publish, versions                 GET /sites/host?host=…      (5 s edge cache)
 Dashboard ─────────────────────────────▶ Convex ◀─── GET /sites/snapshot?siteId&version (immutable)
 (MCP later)   saveSiteContent             │                    ▲
               requestPublish ──▶ siteVersions row,             │
                                  sites.publishedVersion++      │
                                                       Renderer Worker (Astro SSR)
 Visitor ── kilta.haalarikone.fi / kilta.fi ─────────▶ host → pointer → snapshot → HTML
                                                       HTML cached per (host, version, path)
```

**Boundary:** Convex is the CMS (drafts, validation, publish, history, domains, auth). The renderer is stateless and read-only: it only maps _domain → site → published snapshot → HTML_. Anything that writes content (dashboard, a future MCP server, imports) talks to Convex and never to the renderer.

**Why no build per publish:** a publish inserts an immutable `siteVersions` row and bumps `sites.publishedVersion`. The renderer looks up the pointer (cached ≤ `SITES_POINTER_TTL` seconds, default 5) and renders the new version, so edits are live within seconds. Cache keys include the version, so nothing has to be purged; old versions simply stop being requested. Snapshots are cached forever (immutable), in-memory and in the edge Cache API.

| Layer                         | Role                                                                                                     |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Next.js (this repo)**       | Marketing, dashboard UI, local static preview route, org seed API (`/api/sites/seed-content`)            |
| **Convex**                    | Users, sites (`contentJson` draft), `siteVersions` (published snapshots), custom domains, HTTP endpoints |
| **`packages/sites-shared`**   | Zod content model, routing (`routes.ts`), SEO (`seo.ts`), page operations (`page-ops.ts`), themes        |
| **`packages/sites-blocks`**   | Shared React blocks + header/footer/theme, used by the editor canvas and the renderer                    |
| **`packages/sites-template`** | Astro: `SITES_RENDER_MODE=server` (multi-tenant renderer) or `static` (one site, `SITE_CONTENT_PATH`)    |

### Routing

All URLs come from `packages/sites-shared/src/routes.ts`, shared by the renderer, the static export, the sitemap and the editor:

- Default language (Finnish) has no prefix: `/`, `/organization/`, `/events/<slug>/`. Other enabled languages: `/en/…`, `/sv/…`.
- Pages are content (`pages[]`, free paths). Events and news get detail pages under `/events/<slug>/` and `/news/<slug>/`.
- Trailing slash is canonical; the renderer 301s `/foo` → `/foo/`, and any non-canonical host → the site's canonical origin (custom domain once active).
- Unknown paths and disabled languages render a localized 404 with status 404.

### SEO

Every page gets: `<title>`, meta description (page SEO → hero subtitle → site description), canonical, hreflang for each enabled language + `x-default`, robots (noindex per page or per site), Open Graph + Twitter card, and JSON-LD (`Organization`, `WebSite`, `Event`, `NewsArticle`, `BreadcrumbList`). `/sitemap.xml` lists every indexable route with language alternates; `/robots.txt` points to it.

### Publish, versions, domains

- `requestPublish` (plan must be active, paths must validate) → new version, live immediately.
- `restoreVersion` republishes an old snapshot as a new version; `unpublish` takes the site offline (404) without deleting anything.
- `setCustomDomain` registers a Cloudflare for SaaS custom hostname (`CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_API_TOKEN`) and polls until DNS + TLS are active. The org points a CNAME at `SITES_CNAME_TARGET`.
- `/sites/snapshot` only serves versions of sites that are currently published.

### Deploying the renderer

1. Cloudflare zone `haalarikone.fi`; enable **Cloudflare for SaaS** with fallback origin `SITES_CNAME_TARGET` (e.g. `sites.haalarikone.fi`, proxied, pointing anywhere — the Worker answers).
2. In `packages/sites-template/wrangler.jsonc` set `SITES_API_URL` to the Convex HTTP actions URL (`https://<deployment>.convex.site`). Check `SITES_PASSTHROUGH_HOSTS` covers every non-site host under the wildcard route (e.g. `www`).
3. `pnpm --dir packages/sites-template deploy:renderer` (builds with `SITES_RENDER_MODE=server SITES_ADAPTER=cloudflare`, then `wrangler deploy`).
4. Add a Worker route for the SaaS fallback hostname / custom hostnames (`*/*` on the SaaS zone) so custom domains reach the Worker.

Self-hosting instead: `pnpm --dir packages/sites-template build:renderer:node` and run `node dist-server/server/entry.mjs` behind any proxy that forwards `Host`.

### Static export (fallback / local preview)

`requestPreviewBuild` and `pnpm sites:smoke` still produce a static site in `var/sites-dist/<subdomain>/` (served at `/sites-preview/<subdomain>/`). The GitHub Actions path below remains for static exports only; it is no longer needed for publishing.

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

## Static export via CI (optional)

Convex Node actions cannot access your laptop filesystem. When `SITES_REPO_ROOT` is **not** set on the Convex deployment, preview/publish actions call **GitHub `repository_dispatch`** (`sites-publish`), which runs [`.github/workflows/sites-publish.yml`](../.github/workflows/sites-publish.yml):

1. Workflow checks out this repo and runs `pnpm exec tsx scripts/sites-ci-publish.ts`.
2. Script fetches site JSON from Convex using `sites/buildCi:getContentForCiBuild` and the shared secret.
3. Astro build runs with `SITE_BASE_PATH=/` (real Pages URLs).
4. If Cloudflare secrets are present, `wrangler pages deploy` runs.

### Secrets

| Where                   | Name                                             | Purpose                                                  |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| **GitHub repo secrets** | `SITES_CI_BUILD_SECRET`                          | Shared with Convex; protects CI content fetch            |
|                         | `CONVEX_URL`                                     | Cloud deployment URL                                     |
|                         | `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN` | Optional Pages deploy                                    |
| **Convex env**          | `SITES_CI_BUILD_SECRET`                          | Same value as GitHub                                     |
|                         | `GITHUB_DISPATCH_TOKEN`                          | PAT with `repo` + workflow dispatch                      |
|                         | `GITHUB_DISPATCH_REPO`                           | Optional, default `valtterisa/haalarikone-fi`            |
|                         | `CONVEX_URL`                                     | Used when local actions run CI script (optional)         |
|                         | `SITE_ASSET_ORIGIN`                              | Optional, e.g. `https://haalarikone.fi` for `/org-logos` |

Local dev still uses `SITES_REPO_ROOT` for instant preview builds.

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

### Hosting (Convex env)

| Variable               | Purpose                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| `SITES_ROOT_DOMAIN`    | Root for free subdomains, default `haalarikone.fi`                      |
| `SITES_CNAME_TARGET`   | What custom domains CNAME to, default `sites.<root>`                    |
| `CLOUDFLARE_ZONE_ID`   | Zone with Cloudflare for SaaS (custom hostnames)                        |
| `CLOUDFLARE_API_TOKEN` | Token with _SSL and Certificates: Edit_ on that zone (custom hostnames) |

### Renderer (Worker vars, `wrangler.jsonc`)

| Variable                  | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `SITES_API_URL`           | Convex HTTP actions URL                                        |
| `SITES_POINTER_TTL`       | Seconds the host → version lookup is cached (default 5)        |
| `SITE_ASSET_ORIGIN`       | Origin for `/org-logos/…` and other relative assets            |
| `SITES_PASSTHROUGH_HOSTS` | Hosts on the wildcard route that are not org sites (to origin) |

## Payment

`activatePlan` mutation is a **stub** (sets `planStatus: active`). TODO(Valtteri): Stripe or invoice webhook.

## Interest email (marketing CTAs)

`lib/sites-config.ts` — `SITES_CONTACT_EMAIL` (TODO for production address).

## MCP

Not implemented yet. It fits on top of Convex without touching the renderer: expose tools that read the draft (`contentJson`), apply validated edits through the same zod schema and page operations (`page-ops.ts`, `validatePagePaths`), and call `requestPublish`. Because publishing is a snapshot + version bump, MCP edits go live the same way dashboard edits do.
