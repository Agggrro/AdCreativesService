import { cookies, headers } from "next/headers";
import {
  LEGACY_LOCALE_COOKIE,
  LOCALE_COOKIE,
  dictionaries,
  type Dict,
  type Locale,
} from "./dictionaries";
import { LOCALE_HEADER, resolveLocale } from "./locale";

/**
 * The active UI locale for a server render. A valid `hl` on the URL wins — middleware
 * copies it onto `LOCALE_HEADER`, which is the only way a crawler with no cookie sees
 * Russian (ADR-0040). Otherwise the language cookie, then the pre-rename cookie, then
 * English. Never reached from the public VAST path — that endpoint has no session and
 * no UI (docs/design-system.md §8).
 *
 * The legacy cookie is consulted only when the current one is missing, so a
 * visitor who chose their language before the rename keeps it. See
 * `LEGACY_LOCALE_COOKIE` for when this second read can go.
 */
export async function getLocale(): Promise<Locale> {
  const headerList = await headers();
  const jar = await cookies();
  return resolveLocale(
    headerList.get(LOCALE_HEADER),
    jar.get(LOCALE_COOKIE)?.value ?? null,
    jar.get(LEGACY_LOCALE_COOKIE)?.value ?? null,
  );
}

export async function getDict(): Promise<{ locale: Locale; dict: Dict }> {
  const locale = await getLocale();
  return { locale, dict: dictionaries[locale] };
}
