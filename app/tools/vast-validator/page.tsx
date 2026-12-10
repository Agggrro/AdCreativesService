import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/i18n/server";
import { withLocale } from "@/lib/i18n/locale";
import { publicMetadata } from "@/lib/seo";
import { ToolBar } from "@/components/ToolBar";
import { Section } from "@/components/ui/Section";
import { PageHeader } from "@/components/ui/PageHeader";
import { VastValidator } from "@/components/tools/VastValidator";
import { TelegramLead } from "@/components/TelegramLead";
import { SoftwareAppJsonLd } from "@/components/SoftwareAppJsonLd";

/**
 * A tab title and a SERP description are user-visible strings (§10). This page
 * reads the locale cookie already, so an English literal here meant a Russian
 * visitor got `lang="ru"` with an English title.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return publicMetadata(
    locale,
    "/tools/vast-validator",
    dict.tools.validatorMetaTitle,
    dict.tools.validatorMetaDescription,
  );
}

/**
 * The public VAST validator (ADR-0013).
 *
 * Server component for the shell and the top bar; everything below is client
 * state, because a validation run is a conversation rather than a page load.
 */
export default async function VastValidatorPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string | string[] }>;
}) {
  const { locale, dict } = await getDict();
  const t = dict.tools.validator;

  // `?tag=` makes a URL-mode run shareable and repeatable without storing
  // anything on our side. Reading it here rather than in the client component
  // keeps the controlled input's server and client markup identical.
  const { tag } = await searchParams;
  const initialTag = (Array.isArray(tag) ? tag[0] : tag) ?? "";

  return (
    <main className="flex flex-1 flex-col">
      <SoftwareAppJsonLd
        locale={locale}
        path="/tools/vast-validator"
        name={dict.tools.validatorName}
        description={dict.tools.validatorMetaDescription}
      />
      <ToolBar current="validator" />

      <Section tone="surface" pad="md" width="wide" innerClassName="flex flex-col gap-8">
        <PageHeader title={t.title} />
        <VastValidator initialTag={initialTag} />
        <TelegramLead dict={dict} />
        <p>
          <Link
            href={withLocale("/reference", locale)}
            className="type-small w-fit rounded-ctl text-fg-secondary underline underline-offset-4 transition-colors duration-150 hover:text-fg"
          >
            {dict.reference.nav}
          </Link>
        </p>
      </Section>
    </main>
  );
}
