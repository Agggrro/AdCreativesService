import { jsonLdScript } from "@/lib/seo";

/** One schema.org object. `<` in a string cannot close the script element. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }} />
  );
}
