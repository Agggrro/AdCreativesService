# Architecture Decision Records (ADRs)

Each significant or hard-to-reverse decision gets a short, numbered, immutable record.
We don't delete ADRs; we supersede them with a newer one.

## How to add an ADR

1. Copy the template below into `NNNN-short-title.md` (next number, zero-padded).
2. Fill it in. Keep it short — context, decision, consequences.
3. Set status. If it replaces an older ADR, mark the old one `Superseded by NNNN`.
4. Link it from the relevant `docs/` file and from [CLAUDE.md](../../CLAUDE.md) if it
   introduces a project-wide rule.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-tech-stack.md) | Tech stack: Next.js + Supabase + Stripe + Vercel | Accepted (billing amended by 0034, hosting by 0029) |
| [0002](0002-multi-format-creative-delivery.md) | Multi-format creative delivery via adapter layer | Accepted (a document kind beside the adapters, 0035) |
| [0003](0003-access-control-over-code-hiding.md) | Access control over creative-code secrecy | Accepted |
| [0004](0004-mvp-on-free-tiers.md) | Run the MVP entirely on free tiers | Accepted |
| [0005](0005-interactive-image-creatives.md) | Interactive-image creatives via VPAID/SIMID (not display) | Accepted |
| [0006](0006-live-preview-token.md) | Stateless signed tokens for the live "Launch Ad" preview | Accepted |
| [0007](0007-design-system-instrument.md) | "Instrument" design system: single light theme, Sienna accent, cold semantics | Superseded by 0022 |
| [0008](0008-catalog-first-information-architecture.md) | Catalog-first information architecture: three sections, public catalog, honest metrics | Accepted (the navigation superseded in part by 0037) |
| [0009](0009-mandatory-close-control.md) | Mandatory close control, no fixed watch duration | Accepted |
| [0010](0010-advertiser-media-uploads.md) | Advertiser media uploads via a public Storage bucket | Accepted (storage location and replace-delete amended by 0028) |
| [0011](0011-conditional-grouped-config-schemas.md) | Conditional, grouped config schemas — and per-path click-through | Accepted |
| [0012](0012-viewability-measurement.md) | Viewability measurement — OMID pass-through for SIMID, a custom module for VPAID | Accepted |
| [0013](0013-public-free-tools-section.md) | A public free-tools section, and a nav for signed-out visitors | Accepted (the generator reads a session and saves, 0036; indexable locales and the public request, 0040) |
| [0014](0014-vast-inspection-engine.md) | The VAST inspection engine — prose-derived rules, and dry-run by substitution | Accepted |
| [0015](0015-serving-snapshots-on-cdn.md) | Serving snapshots on the CDN, not a live database read | Accepted (store amended by 0029) |
| [0016](0016-three-events-hourly-counters.md) | Three ingested events, counted into hourly buckets | Accepted (start, quartiles and complete counted for VAST video creatives, 0035) |
| [0017](0017-runtime-assets-on-public-cdn.md) | Creative runtime assets on a public, content-addressed CDN | Accepted (store amended by 0029) |
| [0018](0018-dedicated-ad-serving-domain.md) | A dedicated ad-serving domain, with neutral paths | Accepted (CORS superseded by 0026, routing amended by 0029) |
| [0019](0019-creative-telemetry-channel.md) | Creative telemetry over an origin-locked postMessage channel | Accepted |
| [0020](0020-validator-reports-faults-not-opinions.md) | The validator reports faults, not opinions | Accepted |
| [0021](0021-validator-player-on-an-isolated-origin.md) | The validator's player runs on an isolated origin | Accepted |
| [0022](0022-midnight-design-system.md) | "Midnight": one dark theme, a pastel warm accent, and creatives outside the system | Accepted |
| [0023](0023-conversion-postbacks.md) | Conversion postbacks: a click redirect, per-click rows, and an S2S endpoint | Accepted (conversion identity amended by 0027) |
| [0024](0024-pick-message-template.md) | Pick & Message: a message card inside the ad, and sound only on the viewer's tap | Accepted |
| [0025](0025-media-fit-by-height.md) | Advertiser media fit by height, with a blurred fill | Accepted |
| [0026](0026-vast-cors-credentialed-requests.md) | VAST responses answer credentialed requests, as VAST 4.2 requires | Accepted |
| [0027](0027-conversion-goals.md) | Conversion goals: a goal on the postback, one conversion per goal per click | Accepted |
| [0028](0028-creative-media-on-r2.md) | Creative media on Cloudflare R2, served from the ad domain | Accepted |
| [0029](0029-off-vercel-onto-cloudflare-workers.md) | Off Vercel: the ad path and the app on Cloudflare Workers | Accepted |
| [0030](0030-duel-template.md) | Duel: one round of a two-way vote, and a winner clip with its own sound | Accepted |
| [0031](0031-step-builder-and-forwarded-picks.md) | Step Builder: the first steps of a landing's flow, and picks that travel with the click | Accepted |
| [0032](0032-engagement-extends-the-ad.md) | An ad the viewer is engaging with runs longer, up to 30 seconds more | Accepted |
| [0033](0033-vast-error-statistics.md) | VAST errors, counted per code | Accepted |
| [0034](0034-closed-beta-manual-entitlement.md) | Closed beta: entitlement granted by hand, Stripe disconnected | Accepted (where a signed-out visitor asks, 0040) |
| [0035](0035-vast-video-creatives.md) | VAST video creatives: a system template, a version-aware builder, and quartiles counted | Accepted |
| [0036](0036-public-tool-that-saves.md) | A public tool that saves: sign in at the end, the draft kept in the browser | Accepted |
| [0037](0037-reduced-navigation-and-copy.md) | Reduced navigation, one account menu, a leaner landing and text that earns its place | Accepted (the landing's closed-beta note, 0040; the footer, 0041) |
| [0038](0038-creative-workspace.md) | A creative as a workspace: Settings and Stats, an inspector, a template sheet | Accepted |
| [0039](0039-html5-banner-template.md) | HTML5 Banner: an advertiser's own banner in a sandboxed frame inside the slot | Accepted |
| [0040](0040-indexable-locales-and-the-public-request.md) | Indexable locales, and a public request for access | Accepted |
| [0041](0041-vast-reference-and-search-snippets.md) | A public VAST reference, and snippets that name the page | Accepted |

## Template

```markdown
# NNNN. <Title>

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context
<the forces at play, the problem>

## Decision
<what we decided>

## Consequences
<trade-offs, what becomes easier/harder, follow-ups>
```
