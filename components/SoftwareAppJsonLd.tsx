import { absolutePublicUrl, jsonLdScript, softwareApplicationLd } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/locale";

/**
 * schema.org for one free tool (ADR-0040). The URL is that tool's canonical
 * address in the language of this render, so a Russian page does not advertise
 * the English one as itself.
 */
export function SoftwareAppJsonLd({
  locale,
  path,
  name,
  description,
}: {
  locale: Locale;
  path: string;
  name: string;
  description: string;
}) {
  const json = jsonLdScript(
    softwareApplicationLd({
      name,
      description,
      url: absolutePublicUrl(path, locale),
    }),
  );
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
