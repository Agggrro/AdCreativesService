"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LOCALES } from "@/lib/i18n/dictionaries";
import { hrefWithLocale } from "@/lib/i18n/locale";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { Segmented } from "@/components/ui/Segmented";

/**
 * Segmented RU | EN control. Language codes, never flags — a flag denotes a
 * country, not a language (docs/design-system.md §10).
 *
 * Each segment is a link to this same address with `?hl=` (ADR-0040), so a
 * crawler can follow it and the response itself is in that language. Middleware
 * writes the cookie from `hl`, which is what keeps the next page — one that
 * does not repeat the parameter — in the language the visitor just chose.
 */
export function LanguageSwitcher() {
  return (
    <Suspense fallback={<SwitcherLinks search="" />}>
      <SwitcherLinksFromUrl />
    </Suspense>
  );
}

function SwitcherLinksFromUrl() {
  const search = useSearchParams().toString();
  return <SwitcherLinks search={search} />;
}

function SwitcherLinks({ search }: { search: string }) {
  const pathname = usePathname();
  const { locale, dict } = useLocale();

  return (
    <Segmented
      label={dict.nav.language}
      value={locale}
      options={LOCALES.map((code) => ({
        value: code,
        label: code,
        href: hrefWithLocale(pathname, search, code),
      }))}
    />
  );
}
