# 0040. Indexable locales, and a public request for access

- Status: Accepted
- Date: 2026-12-10
- Amends: [0013](0013-public-free-tools-section.md) (the tools grow a request for access), [0034](0034-closed-beta-manual-entitlement.md) (where a signed-out visitor asks), [0037](0037-reduced-navigation-and-copy.md) (the landing's closed-beta note)

## Context

The free tools exist so someone searching for a broken VAST tag, or a tag to make, lands
on a page ([ADR-0013](0013-public-free-tools-section.md)). Two things stopped that from
producing a conversation.

The UI is Russian and English, and the choice lived only in a cookie. A crawler does not
store it, the default is English, and the switcher was a button, so the Russian copy —
the language the queries are in — was never in the HTML a search engine fetched. The
English page was the only one that could be indexed.

The way to ask for access was a Telegram link that appeared after sign-in, and only for
an account that had none. The landing said "closed beta" and did not link anywhere. A
visitor who had found the validator had no next step that reached a person.

## Decision

**`?hl=ru` and `?hl=en` select the language of that response.** Middleware copies a
valid `hl` onto a request header the render reads, ahead of the cookie, and writes the
same cookie the switcher used to write, so the next page — one that does not repeat the
parameter — stays in that language. Anything else is ignored. The header is stripped when
`hl` is absent, so sending it does not choose the language. The ad domain returns before
any of this and still sets no cookie ([ADR-0018](0018-dedicated-ad-serving-domain.md)).

**The English canonical address has no `hl`.** `?hl=en` renders English and points
`rel=canonical` at the address without the parameter, so it is not a second English page.
Home is the origin with no trailing slash; the Russian home is `origin/?hl=ru`, the
address a root-relative `/?hl=ru` link opens. The Russian page is canonical to itself. Each public page — the landing, the catalog, a
template, the two tools — emits `hreflang` for `ru`, `en` and `x-default` (English). The
sitemap lists each of those URLs twice. The switcher is those links, so a crawler can
follow it.

**Russian pages link onward with `?hl=ru`.** English pages stay bare. A crawler that
does not keep the cookie therefore keeps walking the language it arrived in.

**A signed-out visitor asks for access from the page they are on.** One text link, not a
second button, to `t.me/agggrro` with the message already written: "Нужен доступ к
CreoSmith." It replaces the landing's closed-beta note and sits under the validator and
under the generator's stage. The label is translated; the message is not, because one
person reads it. Signing up still does not grant access ([ADR-0034](0034-closed-beta-manual-entitlement.md)).

**Search results get a snippet from the page, not a new section.** `metadataBase` is the
site origin. The catalog and each template have their own title and description, in both
languages; a template's name stays the English string in the database
([ADR-0037](0037-reduced-navigation-and-copy.md)). The two tools carry a
`SoftwareApplication` description with a price of zero and no rating.

## Consequences

- A shared validator run (`?tag=`) is still one page. Its canonical is the tool, without
  the tag, so a run is not a URL of its own in the index.
- The language cookie remains untrusted input. `hl` is the same kind of input, checked
  against the same two values.
- Dashboard, login and the ad paths are unchanged: no `hreflang`, no locale cookie on the
  ad domain, no locale logic on the serving path.
- There is still no promise about when a page appears in a search result. The pages are
  what a crawler can read.
