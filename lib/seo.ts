import type { Metadata, MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";
import { type Locale } from "@/lib/i18n/locale";

/**
 * The day the static public pages last changed their words.
 *
 * A sitemap that stamps `lastmod` with the time of the request tells a crawler
 * every fetch is an edit, and the date stops meaning anything. Template rows
 * carry their own `updated_at`. Reference articles carry theirs.
 */
export const STATIC_PUBLIC_UPDATED = "2026-12-10";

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
/** hreflang pair for one path. `x-default` is the English address. */
export function languageAlternates(path: string): Record<"en" | "ru" | "x-default", string> {
  const en = absolutePublicUrl(path, "en");
  const ru = absolutePublicUrl(path, "ru");
  return { en, ru, "x-default": en };
}

export function publicMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
): Metadata {
  const languages = languageAlternates(path);
  const canonical = locale === "ru" ? languages.ru : languages.en;
  return {
    title,
    description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "CreoSmith",
      locale: locale === "ru" ? "ru_RU" : "en_US",
      alternateLocale: locale === "ru" ? ["en_US"] : ["ru_RU"],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export type ListedPage = {
  path: string;
  /** ISO date, `YYYY-MM-DD`. Not the time the sitemap was fetched. */
  lastModified: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
};

/**
 * One public path, listed twice, with the language pair on each row.
 *
 * The pair is in the HTML too. Repeating it here lets a crawler see both
 * addresses before it fetches the page.
 */
export function sitemapLanguagePair(page: ListedPage): MetadataRoute.Sitemap {
  const languages = languageAlternates(page.path);
  const shared = {
    lastModified: page.lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
    alternates: { languages },
  };
  return [
    { url: languages.en, ...shared },
    { url: languages.ru, ...shared },
  ];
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

/**
 * Who publishes the site. One organization, so the URL is the English home in
 * either language. No rating and no follower count: both would be invented.
 */
export function organizationLd(input: { description: string }): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "CreoSmith",
    url: absolutePublicUrl("/", "en"),
    description: input.description,
  };
}

/** The visible trail of a public page, in order, home first. */
export function breadcrumbLd(items: { name: string; url: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** JSON for a script tag, with `<` escaped so a string cannot close the element. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
