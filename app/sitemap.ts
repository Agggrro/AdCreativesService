import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { absolutePublicUrl } from "@/lib/seo";
import { templateSlug } from "@/lib/template-demo";
import type { Database } from "@/types/database.types";

/**
 * Built per request. It was `revalidate = 3600` — rebuilt at most hourly — but
 * on Cloudflare Workers (ADR-0029) there is no incremental cache to hold the
 * hourly copy, so the declaration would quietly mean "the build's copy,
 * forever". One anon read of the published templates per crawler fetch is the
 * honest version of the same thing: the list changes rarely, crawlers fetch it
 * rarely, and it can never go stale.
 *
 * Nothing below reads a cookie (`createServerSupabase` would, and is not used):
 * a sitemap has no session to read — it is the same list for every visitor.
 */
export const dynamic = "force-dynamic";

/**
 * The public surface, for crawlers.
 *
 * Only pages a signed-out visitor can actually read: the landing page, the
 * template catalog and its detail pages, and the free tools (ADR-0013). The
 * dashboard is deliberately absent — it would be a list of redirects to
 * `/login`.
 *
 * `/tools` itself isn't listed because it isn't a route any more — there is no
 * index page, only the two tool pages below it, reached from the top-bar
 * dropdown (`docs/design-system.md` §6, "Nav dropdown"). `/tools/vast-generator`
 * is listed since the generator shipped (ADR-0035); while it was a placeholder
 * it was absent here and `noindex` on the page, together.
 *
 * Catalog entries are read with a plain anon client — the same rows RLS grants
 * a signed-out visitor through `templates_select_published`, and no service-role
 * key anywhere near a public route. A failure returns the static pages rather
 * than throwing: a sitemap is a hint, and half of one beats a 500.
 *
 * The catalog slug is derived from `templates.type`, not from a `slug` column:
 * there isn't one, by the decision recorded in `supabase/schema.sql` next to the
 * unique index on `type`. This reuses `templateSlug`, the same helper the
 * catalog grid builds its hrefs with, so the sitemap cannot drift into
 * advertising URLs that do not resolve.
 *
 * Each of those pages is listed twice (ADR-0040): the English address, which has
 * no `hl`, and the Russian one at `?hl=ru`. `?hl=en` is not a third URL — it is
 * the English page, and its canonical says so.
 */
function listed(
  path: string,
  now: Date,
  changeFrequency: "weekly" | "monthly",
  priority: number,
  lastModified?: Date,
): MetadataRoute.Sitemap {
  const entry = {
    lastModified: lastModified ?? now,
    changeFrequency,
    priority,
  };
  return [
    { url: absolutePublicUrl(path, "en"), ...entry },
    { url: absolutePublicUrl(path, "ru"), ...entry },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    ...listed("/", now, "weekly", 1),
    ...listed("/catalog", now, "weekly", 0.8),
    ...listed("/tools/vast-validator", now, "monthly", 0.9),
    ...listed("/tools/vast-generator", now, "monthly", 0.9),
  ];

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) return staticPages;

    const supabase = createClient<Database>(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: templates } = await supabase
      .from("templates")
      .select("type, updated_at")
      .eq("is_published", true)
      // A system template (ADR-0035) has no /catalog page to list.
      .eq("in_catalog", true);

    return [
      ...staticPages,
      ...(templates ?? [])
        .filter((template) => Boolean(template?.type))
        .flatMap((template) =>
          listed(
            `/catalog/${templateSlug(template.type)}`,
            now,
            "monthly",
            0.7,
            template.updated_at ? new Date(template.updated_at) : undefined,
          ),
        ),
    ];
  } catch {
    return staticPages;
  }
}
