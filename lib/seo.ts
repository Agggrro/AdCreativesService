import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site";
import { type Locale } from "@/lib/i18n/locale";

/**
 * The address a public page is indexed at (ADR-0040).
 *
 * English is the path with no `hl`, and `?hl=en` is that same page, not a second
 * one. Russian is the same path with `?hl=ru`. Home is the origin with no
 * trailing slash — that is the canonical Next emits — and the Russian home is
 * `origin/?hl=ru`, which is where a root-relative `/?hl=ru` link lands.
 */
export function absolutePublicUrl(path: string, locale: Locale): string {
  const base = getSiteUrl().replace(/\/+$/, "");
  if (path === "/" || path === "") {
    return locale === "ru" ? `${base}/?hl=ru` : base;
  }
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  return locale === "ru" ? `${url}?hl=ru` : url;
}

/**
 * Canonical and hreflang for one public page.
 *
 * The Russian page is canonical to itself. The English page, including a visit
 * that arrived as `?hl=en`, is canonical to the address without the parameter.
 * `x-default` is that English address.
 */
export function publicMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
): Metadata {
  const en = absolutePublicUrl(path, "en");
  const ru = absolutePublicUrl(path, "ru");
  return {
    title,
    description,
    alternates: {
      canonical: locale === "ru" ? ru : en,
      languages: {
        en,
        ru,
        "x-default": en,
      },
    },
  };
}

/**
 * schema.org for a free tool. Name, description, the canonical URL and a price
 * of zero — nothing else. A rating or a user count would be invented.
 */
export function softwareApplicationLd(input: {
  name: string;
  description: string;
  url: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    description: input.description,
    url: input.url,
    applicationCategory: "BusinessApplication",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

/** JSON for a script tag, with `<` escaped so a string cannot close the element. */
export function jsonLdScript(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
