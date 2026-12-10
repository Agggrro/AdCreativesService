import type { Metadata } from "next";
import { getDict } from "@/lib/i18n/server";
import { withLocale } from "@/lib/i18n/locale";
import { publicMetadata } from "@/lib/seo";
import { createServerSupabase } from "@/lib/supabase/server";
import { withNext } from "@/lib/safe-next";
import { getCdnUrl } from "@/lib/site";
import { ToolBar } from "@/components/ToolBar";
import { VideoTagGenerator } from "@/components/vast-gen/VideoTagGenerator";
import { emptyDraft } from "@/components/vast-gen/draft";
import { TelegramLead } from "@/components/TelegramLead";
import { SoftwareAppJsonLd } from "@/components/SoftwareAppJsonLd";
import { createVideoCreative } from "@/app/dashboard/creatives/video-actions";

/**
 * A tab title and a SERP description are user-visible strings (§10), so they
 * come from the dictionary. Indexed since the generator shipped (ADR-0035): the
 * placeholder was `noindex` only for as long as it did nothing.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return publicMetadata(
    locale,
    "/tools/vast-generator",
    dict.tools.generatorMetaTitle,
    dict.tools.generatorMetaDescription,
  );
}

/**
 * The VAST generator (ADR-0035, ADR-0036): a VAST video creative built from a
 * form, saved to Creatives, served as a dynamic tag.
 *
 * Public, like every tool: a signed-out visitor configures everything, previews
 * the XML and plays it — and creating it takes an account, with the draft kept
 * in their browser across the sign-in (ADR-0036). The page reads the session
 * only to choose between those two endings; nothing is stored for a visitor.
 *
 * Its screen is a workspace like a creative's (docs/design-system.md §6,
 * "Workspace"; ADR-0038): the tools' bar, the outline of the tag's sections, the
 * stage with the player and the XML, and the inspector.
 */
export default async function VastGeneratorPage({
  searchParams,
}: {
  searchParams: Promise<{ resume?: string | string[] }>;
}) {
  const { locale, dict } = await getDict();
  const t = dict.vastGen;
  const { resume } = await searchParams;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="flex flex-1 flex-col">
      <SoftwareAppJsonLd
        locale={locale}
        path="/tools/vast-generator"
        name={dict.tools.generatorName}
        description={dict.tools.generatorMetaDescription}
      />
      <VideoTagGenerator
        bar={<ToolBar current="generator" />}
        heading={t.title}
        lead={<TelegramLead dict={dict} />}
        mode="create"
        signedIn={Boolean(user)}
        // Back from signing in, and only then, the draft kept in this
        // browser is restored: a later visit starts clean (ADR-0036).
        resume={resume === "1"}
        cdnUrl={getCdnUrl()}
        signInHref={withNext("/login", withLocale("/tools/vast-generator?resume=1", locale))}
        action={createVideoCreative}
        initialDraft={emptyDraft()}
      />
    </main>
  );
}
