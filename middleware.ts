import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { getCdnHost } from "@/lib/site";
import {
  LOCALE_COOKIE,
  LOCALE_HEADER,
  LOCALE_MAX_AGE,
  LOCALE_QUERY,
  localeFromQuery,
} from "@/lib/i18n/locale";

export async function middleware(request: NextRequest) {
  // Nothing may set a cookie on the ad domain (ADR-0018). It loads inside other
  // people's players on other people's pages, so any cookie there is a
  // third-party cookie that browsers are busy killing anyway — and this is the
  // one function in the app that writes them: the session cookie
  // (lib/supabase/middleware.ts rotates it) and, off this host, the language
  // cookie below.
  //
  // The hot ad paths never reach here at all: `v`, `t` and `c` are excluded by
  // the matcher below, because middleware runs *before* the rewrites and so sees
  // the public path, not `/api/vast`. This check covers everything else that
  // arrives on that host — a stray crawler, a probe, the ad-ops page — and makes
  // "no cookies" a property of the code rather than of the routing table.
  const cdnHost = getCdnHost();
  if (cdnHost && request.headers.get("host") === cdnHost) {
    // No cookie, and no language header either: a caller must not pick the copy
    // on this host by sending one (ADR-0018, ADR-0040).
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete(LOCALE_HEADER);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // `hl` picks the language of this response, and only `ru` or `en` (ADR-0040).
  // The header is set here and stripped otherwise, so a request cannot choose the
  // language by sending `x-creosmith-locale` itself. The cookie is what the next
  // page, which may not repeat `hl`, renders from. Neither is written on the ad
  // domain: that return is above, and this function is the only one that would.
  const requestHeaders = new Headers(request.headers);
  const hl = localeFromQuery(request.nextUrl.searchParams.get(LOCALE_QUERY));
  if (hl) requestHeaders.set(LOCALE_HEADER, hl);
  else requestHeaders.delete(LOCALE_HEADER);

  const response = await updateSession(request, requestHeaders);
  if (hl) {
    response.cookies.set(LOCALE_COOKIE, hl, {
      path: "/",
      maxAge: LOCALE_MAX_AGE,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  // Run on everything except static assets and the public ad-serving / webhook
  // paths (no auth session there — skip the overhead).
  //
  // "api/vast(?!/preview)" excludes the real /api/vast serving endpoint but NOT
  // its /preview subpath (a plain "api/vast" alternative would otherwise also
  // swallow /api/vast/preview as a prefix match). "api/vast/preview/" (with the
  // trailing slash) separately excludes only the GET .../[token] fetch leg,
  // which is public/self-authorizing by design — the bare POST /api/vast/preview
  // mint endpoint needs the session and must stay inside the matcher.
  //
  // "api/tools" is the free VAST validator: public, unauthenticated, and with a
  // latency budget of its own — /hop sits inside the player's wrapper-resolution
  // timeout, so a Supabase getUser() round trip per hop is pure cost. The /tools
  // *pages* stay inside the matcher, since they render the top bar and need to
  // know whether the visitor is signed in.
  //
  // "api/creative" is the asset path a player fetches for the SIMID document and
  // the VPAID fallback unit. It was missing from this list, so every one of
  // those fetches was paying a Supabase auth.getUser() round trip before serving
  // a byte — on a request that has no session by construction, so the call could
  // only ever return null. That is a Supabase dependency on exactly the path
  // ADR-0015 and ADR-0017 set out to make Supabase-free.
  //
  // "api/cron" is invoked by the app Worker's scheduled handler with a bearer
  // token, never a session cookie; the route does its own authorization.
  //
  // "api/dev" is the local-only developer surface. Excluded for both reasons
  // already given above. `/api/dev/session` writes the session cookie itself
  // after signing in, so letting updateSession() rotate the *pre-login* cookies
  // onto the same response makes two independent writers of one chunked cookie
  // set, and which one wins comes down to merge order rather than to logic.
  // `/api/dev/unit/*` is the `api/creative` case again: a static asset fetched
  // once per run — cache-busted, so every time — on a request that has no
  // session by construction.
  //
  // "v", "t" and "c" are the neutral public paths from next.config.ts. They must
  // be listed by those names, not by what they rewrite to: middleware runs
  // before beforeFiles/afterFiles rewrites, so it sees `/v`, and the `api/vast`
  // exclusion above would not cover it. Without them every impression would pay
  // an edge invocation and an auth round trip.
  //
  // "r" and "pb" (ADR-0023) for the same reason, under both names: the click
  // redirect is a viewer leaving an ad, and a postback is a network's server —
  // neither can carry a session, and the click is waiting on this response.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|v$|t$|r$|pb$|c/|api/vast(?!/preview)|api/vast/preview/|api/track|api/click|api/postback|api/creative|api/cron|api/dev|api/preview-unit|api/tools|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
