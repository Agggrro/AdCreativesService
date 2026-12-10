/**
 * The UI language as data, with no Next.js and no copy in it, so middleware can
 * decide a request's language without bundling the dictionaries.
 *
 * `hl` on a public URL is what a crawler can follow (ADR-0040). The cookie is
 * what keeps a person on that language after they leave the URL that named it.
 * Neither value is authority: both are allow-listed to `ru` | `en` and only
 * pick a dictionary.
 */

export const LOCALES = ["ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "creosmith_locale";

/**
 * The pre-rename cookie name, read as a fallback so the AdInteract → CreoSmith
 * rename does not silently reset every existing visitor to `DEFAULT_LOCALE`
 * ("en"): a Russian user who had chosen RU would otherwise come back to an
 * English UI with nothing to explain it.
 *
 * Read-only and never written — middleware writes `LOCALE_COOKIE` when a page is
 * opened with `hl`, so a visitor migrates the first time they pick a language.
 * Delete this once the
 * old cookies have aged out (they were written with a 1-year max-age, so any
 * time after August 2027).
 */
export const LEGACY_LOCALE_COOKIE = "adinteract_locale";

/** Query key a crawler follows. `?hl=ru` is a Russian page; `?hl=en` is English. */
export const LOCALE_QUERY = "hl";

/**
 * Request header middleware sets from a valid `hl`, and deletes otherwise, so a
 * caller cannot pick the rendered language by sending the header themselves.
 */
export const LOCALE_HEADER = "x-creosmith-locale";

/** Same lifetime the switcher's cookie has always had. */
export const LOCALE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** `hl` from the query, or null when it is missing or not a language we ship. */
export function localeFromQuery(value: string | null): Locale | null {
  return isLocale(value) ? value : null;
}

/**
 * What the page renders. A valid `hl` wins, so `?hl=en` is English even when the
 * cookie says Russian; without one, the cookie, then the pre-rename cookie, then
 * English. A crawler sends none of them and gets English, which is the canonical
 * page.
 */
export function resolveLocale(
  header: string | null,
  cookie: string | null,
  legacy: string | null,
): Locale {
  if (isLocale(header)) return header;
  if (isLocale(cookie)) return cookie;
  if (isLocale(legacy)) return legacy;
  return DEFAULT_LOCALE;
}

/**
 * A link that stays on the language of the page it was rendered in.
 *
 * Russian pages carry `?hl=ru` so a crawler that does not store the cookie keeps
 * walking the Russian site. English pages stay bare: the address without `hl`
 * is the canonical English URL, and adding `?hl=en` to every link would publish
 * a second English copy.
 *
 * An existing query is kept. The path is expected to be one of ours — a leading
 * slash, no protocol — which every caller builds itself.
 */
export function withLocale(path: string, locale: Locale): string {
  if (locale !== "ru") return path;
  const hashAt = path.indexOf("#");
  const hash = hashAt >= 0 ? path.slice(hashAt) : "";
  const withoutHash = hashAt >= 0 ? path.slice(0, hashAt) : path;
  const queryAt = withoutHash.indexOf("?");
  const pathname = queryAt >= 0 ? withoutHash.slice(0, queryAt) : withoutHash;
  const params = new URLSearchParams(queryAt >= 0 ? withoutHash.slice(queryAt + 1) : "");
  params.set(LOCALE_QUERY, "ru");
  return `${pathname}?${params.toString()}${hash}`;
}

/**
 * The language switcher's own link: `hl` is always written, for both languages,
 * so choosing English from a Russian page is `?hl=en` and actually overrides the
 * cookie. Other parameters on the page (`tag`, `resume`) stay.
 */
export function hrefWithLocale(pathname: string, search: string, locale: Locale): string {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  params.set(LOCALE_QUERY, locale);
  return `${pathname}?${params.toString()}`;
}
