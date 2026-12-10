import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { getDict } from "@/lib/i18n/server";
import { publicMetadata } from "@/lib/seo";
import { demoConfig, demoUnitKey, slugToType, templateSlug } from "@/lib/template-demo";
import { AppTopBar } from "@/components/AppTopBar";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Section } from "@/components/ui/Section";
import { Footer } from "@/components/ui/Footer";
import { VpaidPreview } from "@/components/VpaidPreview";
import { LinkButton } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Field";
import { Chip } from "@/components/ui/Chip";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { locale, dict } = await getDict();
  const supabase = await createServerSupabase();
  const { data: template } = await supabase
    .from("templates")
    .select("name, type, supported_standards")
    .eq("type", slugToType(slug))
    .eq("is_published", true)
    .eq("in_catalog", true)
    .maybeSingle();

  if (!template) return {};

  const standards = template.supported_standards.join(", ");
  const description = standards
    ? `${template.name}. ${dict.catalog.templateMetaLead} ${standards}.`
    : `${template.name}. ${dict.catalog.templateMetaLead}`;

  return publicMetadata(
    locale,
    `/catalog/${templateSlug(template.type)}`,
    `${template.name} — ${dict.catalog.templateMetaKind}`,
    description,
  );
}

export default async function TemplatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabase();
  const { locale, dict } = await getDict();

  const [{ data: template }, { data: auth }] = await Promise.all([
    supabase
      .from("templates")
      .select("id, name, description, type, supported_standards, runtime_keys, config_schema")
      .eq("type", slugToType(slug))
      .eq("is_published", true)
      // A system template (ADR-0035) has no catalog page of its own.
      .eq("in_catalog", true)
      .maybeSingle(),
    supabase.auth.getUser(),
  ]);

  if (!template) notFound();

  const user = auth.user;
  const unitKey = demoUnitKey(template.runtime_keys);
  // "photo" (not the neutral public/demo/ placeholders): the same seeded
  // photographic demo imagery as the landing hero, so a template's own page
  // never shows an empty gray well (docs/design-system.md §6).
  const config = unitKey ? demoConfig(template.config_schema, unitKey, "photo") : null;

  return (
    <main className="flex flex-1 flex-col">
      <AppTopBar />

      <Section
        tone="ground"
        pad="md"
        width="wide"
        innerClassName="flex flex-col gap-6"
      >
        <Breadcrumb
          locale={locale}
          label={dict.nav.trail}
          items={[
            { name: dict.nav.home, path: "/" },
            { name: dict.nav.catalog, path: "/catalog" },
            { name: template.name, path: `/catalog/${templateSlug(template.type)}` },
          ]}
        />

        <div className="flex flex-col gap-4">
          <h1 className="type-h1 max-w-[22ch]">{template.name}</h1>
          <p className="type-body-lg max-w-[66ch] text-fg-secondary">
            {template.description}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="label-instr">{dict.catalog.standards}</span>
            {template.supported_standards.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user ? (
            <LinkButton
              href={`/dashboard/creatives/new?template=${template.id}`}
              variant="primary"
            >
              {dict.catalog.configure}
            </LinkButton>
          ) : (
            <LinkButton href="/signup" variant="primary">
              {dict.catalog.signInToConfigure}
            </LinkButton>
          )}
          {/* The single-template purchase buttons that stood here (ADR-0008)
              went with Stripe: during the closed beta access is granted per
              account, for every template, on /dashboard/admin (ADR-0034). */}
        </div>

      </Section>

      {/*
        The demo band lifts to `surface` so the well — which keeps the ground tone
        — has something to sit on. A well on a ground band is invisible (§7).
      */}
      <Section
        tone="surface"
        pad="md"
        width="wide"
        bordered
        innerClassName="flex flex-col gap-3"
      >
        <h2 className="label-instr">{dict.catalog.demoTitle}</h2>
        {unitKey && config ? (
          <VpaidPreview
            templateKey={unitKey}
            config={config}
            caption={dict.catalog.demoHint}
          />
        ) : (
          <Panel className="p-6">
            <p className="type-small text-fg-secondary">{dict.catalog.noDemo}</p>
          </Panel>
        )}
      </Section>

      <Footer dict={dict} locale={locale} />
    </main>
  );
}
