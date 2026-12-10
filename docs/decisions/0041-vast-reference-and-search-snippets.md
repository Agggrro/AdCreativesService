# 0041. A public VAST reference, and snippets that name the page

- Status: Accepted
- Date: 2026-12-10
- Amends: [0040](0040-indexable-locales-and-the-public-request.md) (what a crawler is offered beyond the tools), [0037](0037-reduced-navigation-and-copy.md) (the footer gains the reference)

## Context

Both languages of the existing public pages can be indexed ([ADR-0040](0040-indexable-locales-and-the-public-request.md)). That is the shell. The queries a buyer types are narrower than the shell: which VAST version to declare, VPAID or SIMID, and the specific fault a player rejected the tag for. Those answers already exist, as the validator's rules and as [adtech-standards.md](../adtech-standards.md). They were not pages.

Three mechanical holes sat next to that. The sitemap stamped `lastmod` with the time of the request, so the date never meant an edit. A shared link preview was one English card for the whole site. Nothing told a crawler that the pages are one organization, or where a catalog page sits.

## Decision

**A short reference, not a page per rule.** `/reference` lists two guides — the published VAST versions, and VPAID against SIMID — and the faults people hit: a response that is not VAST, a missing or unknown version, an empty document, a URL that needs CDATA, an unreplaced macro, whitespace in a URL, mixed http and https, a missing `AdServingId`. The prose is a bilingual dataset in `lib/reference/articles.ts`, the same arrangement as the validator's catalogue. An error page names the rule id it explains, and that id has to be one the validator runs. Each article links to the validator and to the Telegram request. The top bar does not grow an item. The footer does.

**`lastmod` is the day the words changed.** Static pages and reference articles carry a date. A template row carries `updated_at`. The sitemap does not substitute the time it was fetched. Each row names the English and Russian addresses, and `x-default`, so the pair is visible before the HTML.

**A link preview is the page's own snippet.** `title`, `description` and `url` in Open Graph follow the language and the canonical address of that response. The picture stays the one site card: it has no locale to read.

**Organization, once, and a breadcrumb that matches the page.** The landing carries an `Organization` with the name, the English home, and the page's description. No rating and no count. Catalog, a template, the reference index and an article show the same trail a `BreadcrumbList` names. The last crumb is the page and is not a link.

## Consequences

- `npm run test:seo` pins the canonical pair, the fixed `lastmod`, the organization shape, and that a cited rule id exists.
- The reference does not promise a ranking, and it does not invent a price, a review, or a user count.
- Dashboard, login and the ad paths are unchanged.
