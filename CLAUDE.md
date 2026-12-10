# CreoSmith — Project Context (CLAUDE.md)

> This file is loaded into every Claude Code session. It is the **single source of
> truth for how we work**. Keep it short and current. Detailed knowledge lives in
> `docs/` — link to it, don't duplicate it here.

## What we're building

**CreoSmith** is a B2B self-serve SaaS where media buyers and creative agencies
generate and manage **interactive video ad creatives** (SIMID / VPAID / future
standards) without writing code. Users configure a template, get a dynamic **VAST
tag URL**, and paste it into their DSP. Access is gated by subscription: when a
subscription lapses, the dynamic VAST stops serving the interactive payload.

GitHub repo: https://github.com/Agggrro/AdCreativesService (production code only —
we push after a case is built and verified locally).

## Tech stack

- **App (FE+BE):** Next.js (App Router, TypeScript)
- **Styling/UI:** Tailwind CSS, Lucide React
- **DB + Auth:** Supabase (PostgreSQL, RLS)
- **Billing:** none during the closed beta — access is granted by hand on
  `/dashboard/admin` by the accounts in `ADMIN_EMAILS`, as a manual `all_access` row in
  `subscriptions` ([ADR-0034](docs/decisions/0034-closed-beta-manual-entitlement.md)).
  Stripe was removed on 2026-11-03; the table and the entitlement predicate are unchanged.
- **Hosting:** Cloudflare Workers, since 2026-10-03 — `creosmith-web` is the app on
  `creosmith.com`, through OpenNext (`wrangler.jsonc`, `workers/web`), and
  `creosmith-ads` the ad domain (`workers/ads`)
  ([ADR-0029](docs/decisions/0029-off-vercel-onto-cloudflare-workers.md)). Vercel was
  decommissioned the same day; nothing runs there. **The app's
  Worker is built and deployed by CI only** — `opennextjs-cloudflare build` copies any
  `.env*` file into the bundle, so a build next to `.env.local` would ship its secrets.
- **Serving snapshots:** Workers KV (`creosmith-snapshots`)
- **Advertiser media:** Cloudflare R2 behind `media.smithcdn.net` ([ADR-0028](docs/decisions/0028-creative-media-on-r2.md))

## Non-negotiable AdTech rules

These are the things that quietly break products in this domain. Violating them is a
bug even if the code "works". Details in [docs/adtech-standards.md](docs/adtech-standards.md).

1. **Multi-format by design.** Never hardcode a single interactive standard. A
   template is optimized into multiple variants (SIMID, VPAID, …) and the user
   picks the format in the UI. All interactive VAST generation goes through a
   **format adapter** layer. See [ADR-0002](docs/decisions/0002-multi-format-creative-delivery.md).
   A plain VAST video creative is a document kind of its own beside the adapters, built
   per version by `lib/vast-gen` ([ADR-0035](docs/decisions/0035-vast-video-creatives.md)).
2. **We do access control, not code hiding.** Client-executed creative JS is always
   inspectable. We never claim the code is "impossible to access". Our real levers:
   dynamic VAST kill-switch, short-TTL signed URLs, server-side config injection,
   obfuscation. See [ADR-0003](docs/decisions/0003-access-control-over-code-hiding.md).
3. **The VAST endpoint is a public, high-QPS, latency-sensitive ad-serving path.**
   - No user session → **RLS does not apply**; use a scoped service-role read.
   - **Never call a billing provider or auth on this path.** Entitlement is denormalized
     into the serving snapshot and republished by whoever writes `subscriptions`.
   - Prefer edge runtime + short-TTL cache with explicit invalidation.
   - **The ad domain is a Worker running the app's own handlers.** `workers/ads` routes
     to `lib/serving/http/`, the same modules the Next routes wrap — change the handler,
     never a copy, and `npm run test:vast` pins the bytes both runtimes emit
     ([ADR-0029](docs/decisions/0029-off-vercel-onto-cloudflare-workers.md)).
   - **CORS is the VAST 4.2 rule:** echo the `Origin` with
     `Access-Control-Allow-Credentials: true` — `*` only for a request with no origin —
     plus `Vary: Origin`, all through `lib/vast/cors.ts` and pinned by `npm run test:cors`.
     See [ADR-0026](docs/decisions/0026-vast-cors-credentialed-requests.md).
   See [docs/architecture.md](docs/architecture.md) and [docs/security.md](docs/security.md).

## Non-negotiable design rules

The UI is governed by **Midnight** — the design system in
[docs/design-system.md](docs/design-system.md), decided in
[ADR-0022](docs/decisions/0022-midnight-design-system.md) (superseding ADR-0007). It is
binding on every page, component, state, and user-visible string. The short version:

1. **One dark theme.** No light theme, no toggle, no `prefers-color-scheme`, no `dark:`
   variants. The theme is not conditional.
2. **Warm is action, cold is alarm.** The apricot accent (`#E9A57B`) means action or
   current selection only — twice per product screen, three times on `/` and `/catalog`.
   Errors are cold red, informational states are blue. Never the reverse.
3. **Tokens only, and contrast is computed.** No literal hex and no Tailwind palette
   colours in `app/` or `components/`. Every new pair gets its WCAG ratio measured and
   written down — text ≥ 4.5:1, non-text ≥ 3:1. Need a value the system lacks? Amend the
   doc first.
4. **Human writes sans, machine writes mono.** VAST tags, ids, formats, timecodes,
   metrics, status words, labels, and all text inputs are IBM Plex Mono with
   `tabular-nums`; prose is Onest; display headings are Prata at 32px and up.
5. **Elevation, not shadows.** Radius scale 8/12/16/20, 8pt grid, 44px table rows, lists
   are tables with a semantic state rail — not card grids.
6. **Every surface is responsive**, checked at 360 / 390 / 768 / 1280 / 1920 / 2560. Page
   shells go through `ui/Container.tsx` inside `ui/Section.tsx` — a hand-typed
   `max-w-[…]` is a defect. Full-bleed colour with contained prose is what owns a wide
   monitor.
7. **Every user-visible string is RU + EN** through the i18n layer, at the moment it is
   written, and earns its place first — the five questions in
   [docs/design-system.md](docs/design-system.md) §10
   ([ADR-0037](docs/decisions/0037-reduced-navigation-and-copy.md)). No locale logic on the
   public VAST path.

**Creative templates are the one exemption.** `runtime/templates/**` and
`runtime/lib/vpaid-base.js` sit outside the palette, type scale, radius scale and depth
rules — a creative wears the advertiser's brand, not ours. They are still bound by the
close control ([ADR-0009](docs/decisions/0009-mandatory-close-control.md)), the VPAID
lifecycle plus `api.debug`, the `creative-check` gate, and legibility. Nothing there is a
precedent for anything in `app/`.

**Before building any new interface and after finishing it, invoke the
[`design-check`](.claude/skills/design-check/SKILL.md) skill.**

## Documentation discipline (read before committing)

Docs are part of the change, not an afterthought. **Every change that affects
behavior, schema, billing, security posture, or an AdTech standard MUST update the
relevant `docs/` file in the same change.** This is enforced by the
[`doc-sync`](.claude/skills/doc-sync/SKILL.md) skill — invoke it whenever you
finish a unit of work. Architectural decisions get a new ADR in `docs/decisions/`.

If code and docs disagree, that is a defect to fix, not a discrepancy to ignore.

## Quality gates (when to call which agent/skill)

- Before **and** after any creative-template work — a new or changed render module in
  `runtime/templates/`, the shared base in `runtime/lib/vpaid-base.js`, a template's
  `config_schema`, or the runtime build — run the **`creative-check`** skill. It is
  mandatory: a template is verified by running it in `/dev/harness`, never by reasoning
  that it should work.
- After writing/changing VAST/SIMID/VPAID output → **`vast-spec-reviewer`** subagent,
  `npm run test:vast` — the golden documents and signatures in `lib/vast/__golden__/` —
  and `npm run check:vast-xsd`, which validates every golden against IAB's XSD for its
  version. Rewrite goldens (`UPDATE_GOLDEN=1`) only for a change you meant, after reading
  the diff.
- After changing the VAST video generator (`lib/vast-gen/`, or the version tables in
  `lib/vast-inspect/spec.ts` it reads) → `npm run test:vast`, which holds every version's
  document to zero findings from our own validator, and `npm run check:vast-xsd` — the
  only check of the orders below `InLine`. `validate.ts` runs on every serve, so a rule there is a rule on
  the ad path. See [ADR-0035](docs/decisions/0035-vast-video-creatives.md).
- After changing where sign-in may return to (`lib/safe-next.ts`, the `next` hops in
  `app/auth/`, `/login`, `/signup`), or what those pages say went wrong
  (`lib/auth-errors.ts`) → `npm run test:auth`. It is the open-redirect guard
  ([ADR-0036](docs/decisions/0036-public-tool-that-saves.md)), and it pins that the pages
  echo no query text.
- After changing a public page's address, its snippet, the sitemap, or the VAST
  reference (`lib/seo.ts`, `app/sitemap.ts`, `lib/reference/`) → `npm run test:seo`.
  It pins the canonical pair, the fixed `lastmod`, and that a reference page cites
  a rule the validator runs. See [ADR-0041](docs/decisions/0041-vast-reference-and-search-snippets.md).
- After changing the ad path's handlers (`lib/serving/http/`) or the ad Worker
  (`workers/ads`) → `npm run test:vast`, `npm run test:ads` (the Worker's cache, last-good
  copy, forwards and headers, against fakes), `npm run test:cors`, and a dry-run bundle
  (`npx wrangler deploy -c workers/ads/wrangler.jsonc --dry-run --outdir <tmp>`): an
  import that only resolves under Next fails there, not in production.
- After changing the snapshot store (`lib/serving/store*.ts`, `lib/serving/kv.ts`) →
  `npm run test:snapshots`. A failed read must stay distinguishable from a missing
  document; the serving path depends on it.
- After changing the VAST **inspection** rules (`lib/vast-inspect/`) → `npm run check:vast`
  against a running dev server. It pins the fixture corpus and the dry-run guarantee;
  a false positive on a conformant tag is as much a defect as a missed violation.
- After any Supabase migration, query, or RLS change → **`supabase-rls-auditor`** subagent.
- After changing the postback parser (`lib/postback.ts`, the trust boundary for what a
  partner network sends `/pb`) → `npm run test:postback`. See [ADR-0027](docs/decisions/0027-conversion-goals.md).
- After changing what the click redirect `/r` forwards (`appendForwardedParams` in
  `lib/click-destination.ts`) → `npm run test:click`. It must never override a parameter
  the owner's destination has. See [ADR-0031](docs/decisions/0031-step-builder-and-forwarded-picks.md).
- After changing media URL parsing or the R2 layer (`lib/creative-media.ts`, `lib/r2.ts` —
  in R2, which has no RLS, they are the guard against a cross-tenant delete) →
  `npm run test:media`. See [ADR-0028](docs/decisions/0028-creative-media-on-r2.md).
- After any change to the closed-beta grant (`app/dashboard/admin/`), `lib/admin.ts`,
  subscription rows or the entitlement gate → **`billing-integrity-reviewer`** subagent.
- After changing **either** copy of the entitlement predicate — `private.is_entitled` in
  `supabase/schema.sql` or `lib/serving/entitlement.ts` — change the other in the same
  commit and run `npm run check:entitlement` (compares Postgres's own verdict against the
  TypeScript port) plus `npm run test:entitlement`. See [ADR-0015](docs/decisions/0015-serving-snapshots-on-cdn.md).
- After changing anything a serving snapshot projects (creative writers — the video
  actions in `app/dashboard/creatives/video-actions.ts` included — the admin's grant,
  `templates` via `npm run db:seed`) → run `npm run snapshot:backfill`.
- Before **and** after any UI/UX work — new page, component, state, or user-visible
  string → run the **`design-check`** skill, then the **`design-system-reviewer`** subagent.
- Before pushing anything touching payments, auth, or the public VAST endpoint →
  run **`/security-review`**.
- After a unit of work → run **`/code-review`** and **`doc-sync`**.

## Local creative debugging

Building and fixing templates should not require a human in devtools. Three things make
the loop self-contained; all three are local-only and return **404** in production — in
any Worker and on any Vercel deployment (`lib/dev-only.ts`). What actually keeps them off the network is
that `npm run dev` binds `127.0.0.1` — the header check beside it is a second lock, not
the control, because request headers are spoofable. See [docs/security.md](docs/security.md).

- **`GET /api/dev/session`** — signs in the account named by `DEV_LOGIN_EMAIL` /
  `DEV_LOGIN_PASSWORD` in `.env.local` and redirects to the dashboard, so authenticated
  surfaces are reachable without typing into the login form. It calls the same
  `signInWithPassword` a real visitor does — an ordinary session, same cookie, same RLS,
  not a bypass. Create that account yourself; nothing here creates one.
- **`/dev/harness`** — runs a built VPAID unit against config derived from its template
  schema, at four slot sizes, and judges it against the mandatory lifecycle plus the
  ADR-0009 close control. `Run all` sweeps every template **sequentially**, which is
  forced rather than stylistic: VPAID units share the `window.getVPAIDAd` global, so two
  live units on a page render as one. It serves the unit from `runtime/dist/` off disk,
  so **run `npm run build:runtime` before looking** — `/api/preview-unit/*` deliberately
  serves the *published* unit instead and would hide a local edit. It lists **draft**
  templates too: a new template is seeded with `is_published = false`, checked here, and
  published only after the deploy that knows its key
  ([ADR-0024](docs/decisions/0024-pick-message-template.md), `runtime/README.md`).
- **The telemetry channel ([ADR-0019](docs/decisions/0019-creative-telemetry-channel.md))**
  — every VPAID lifecycle event, plus whatever a template declares through
  `api.debug(name, data)`, posted to our own origin and readable on any of our pages as
  `window.__creosmith` (and through `onEvent` in all three preview players). This is the
  only thing that sees inside IMA's cross-origin iframe. Two rules bind it: **never widen
  `targetOrigin`** — that one argument is the whole reason a creative cannot leak state to
  a publisher's page — and **nothing is collected server-side**.

When adding a template, give it an `api.debug("mount", { w, h, … })` and a record for each
state transition that has no VPAID event of its own. That is what makes it debuggable
without a human reading it out — and the mandatory
[`creative-check`](.claude/skills/creative-check/SKILL.md) skill checks that it did.

**The configurator's own preview does not show your local build.** It resolves the unit
through `runtime/manifest.ts` — the *published* object — so an edit appears there only
after `npm run runtime:push`. `/dev/harness` reads `runtime/dist/` off disk and is the one
surface that shows the working copy.

Bugs that reproduce **only** with an ad blocker, or only inside the user's own signed-in
session, are the exception this cannot cover — the in-app browser has neither. Use **Claude
in Chrome** for those, which drives the user's real browser with its real extensions — and
for anything inside the HTML5 banner's sandboxed frame
([ADR-0039](docs/decisions/0039-html5-banner-template.md)): the in-app browser cannot
click into it, and its gesture gate needs a trusted click.

## Conventions

- TypeScript strict. No `any` on data crossing trust boundaries (VAST input, postbacks).
- Secrets only in env vars; never commit `.env*`. `SUPABASE_SERVICE_ROLE_KEY` is
  server-only and must never reach the client bundle.
- Validate all external input (VAST query params, postbacks, form data).
- Conventional Commits. Push to GitHub only after a case is built **and verified locally**.
- **Trunk-based: commit straight to `main`.** There are no feature branches and no PR
  review step in this pipeline — a push to `main` is what deploys to production (CI
  deploys both Workers once every gate has passed), so
  "ship it" means commit to `main` and push. Local verification is the gate that replaces
  the review, which is why the quality gates above are not optional. Do not create a
  branch unless explicitly asked for one.

## Project docs map

- [docs/architecture.md](docs/architecture.md) — system design, the three layers, ad-serving path
- [docs/adtech-standards.md](docs/adtech-standards.md) — VAST/SIMID/VPAID/MRAID, multi-format strategy, protection reality
- [docs/data-model.md](docs/data-model.md) — entities, relationships, RLS intent
- [docs/billing.md](docs/billing.md) — the closed-beta grant, the snapshot publish, the entitlement lifecycle
- [docs/security.md](docs/security.md) — trust boundaries, public endpoint, secrets
- [docs/design-system.md](docs/design-system.md) — Midnight: tokens, typography, components, motion, RU/EN
- [docs/mvp-scope.md](docs/mvp-scope.md) — what's in/out of MVP
- [docs/decisions/](docs/decisions/) — Architecture Decision Records (ADRs)

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
