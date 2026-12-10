import type { Metadata } from "next";
import { createServerSupabase } from "@/lib/supabase/server";
import { getDict } from "@/lib/i18n/server";
import { publicMetadata } from "@/lib/seo";
import { AppTopBar } from "@/components/AppTopBar";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CatalogGrid } from "@/components/CatalogGrid";
import { Section } from "@/components/ui/Section";
import { PageHeader } from "@/components/ui/PageHeader";
import { Footer } from "@/components/ui/Footer";

/**
 * The public template catalog. Deliberately not behind auth: it is the
 * product's most persuasive surface, and making it the same page for a visitor
 * and a signed-in buyer is what gives the buyer a way back to the demos after
 * logging in (ADR-0008). `templates_select_published` already grants anon read.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return publicMetadata(locale, "/catalog", dict.catalog.metaTitle, dict.catalog.metaDescription);
}

export default async function CatalogPage() {
  const supabase = await createServerSupabase();
  const { locale, dict } = await getDict();

  const { data: templates } = await supabase
    .from("templates")
    .select("id, name, description, type, supported_standards")
    .eq("is_published", true)
    // A system template (ADR-0035) is published but is not a tile.
    .eq("in_catalog", true)
    .order("name");

  return (
    <main className="flex flex-1 flex-col">
      <AppTopBar />

      <Section tone="ground" pad="md" width="wide" innerClassName="flex flex-col gap-10">
        <Breadcrumb
          locale={locale}
          label={dict.nav.trail}
          items={[
            { name: dict.nav.home, path: "/" },
            { name: dict.nav.catalog, path: "/catalog" },
          ]}
        />
        <PageHeader title={dict.catalog.title} />
        <CatalogGrid templates={templates ?? []} dict={dict} locale={locale} />
      </Section>

      <Footer dict={dict} locale={locale} />
    </main>
  );
}
