import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { withLocale, type Locale } from "@/lib/i18n/locale";
import { absolutePublicUrl, breadcrumbLd } from "@/lib/seo";

/**
 * The trail a public page shows and the same trail in BreadcrumbList.
 *
 * The last item is the page itself and is not a link. A JSON-LD trail that
 * names pages the visitor cannot see is a second, disagreeing navigation.
 */
export function Breadcrumb({
  locale,
  label,
  items,
}: {
  locale: Locale;
  /** Accessible name of the trail, from the dictionary. */
  label: string;
  /** Home first. `path` is the app path, without `hl`. */
  items: { name: string; path: string }[];
}) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="type-small text-fg-muted">
                  /
                </span>
              )}
              {last ? (
                <span className="type-small text-fg" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={withLocale(item.path, locale)}
                  className="type-small w-fit rounded-ctl text-fg-muted underline underline-offset-4 transition-colors duration-150 hover:text-fg"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <JsonLd
        data={breadcrumbLd(
          items.map((item) => ({
            name: item.name,
            url: absolutePublicUrl(item.path, locale),
          })),
        )}
      />
    </nav>
  );
}
