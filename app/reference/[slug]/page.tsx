import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict } from "@/lib/i18n/server";
import { withLocale } from "@/lib/i18n/locale";
import { publicMetadata } from "@/lib/seo";
import { REFERENCE_ARTICLES, referenceArticle } from "@/lib/reference/articles";
import { AppTopBar } from "@/components/AppTopBar";
import { Breadcrumb } from "@/components/Breadcrumb";
import { TelegramLead } from "@/components/TelegramLead";
import { Footer } from "@/components/ui/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";

export function generateStaticParams() {
  return REFERENCE_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = referenceArticle(slug);
  if (!article) return {};
  const { locale } = await getDict();
  return publicMetadata(
    locale,
    `/reference/${article.slug}`,
    article.title[locale],
    article.description[locale],
  );
}

/**
 * One reference page (ADR-0041). Prose stays in the prose measure. The
 * validator link and the Telegram request are text links, so the page spends
 * no accent.
 */
export default async function ReferenceArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = referenceArticle(slug);
  if (!article) notFound();

  const { locale, dict } = await getDict();
  const t = dict.reference;

  return (
    <main className="flex flex-1 flex-col">
      <AppTopBar />
      <Section tone="ground" pad="md" width="prose" innerClassName="flex flex-col gap-8">
        <Breadcrumb
          locale={locale}
          label={dict.nav.trail}
          items={[
            { name: dict.nav.home, path: "/" },
            { name: t.nav, path: "/reference" },
            { name: article.title[locale], path: `/reference/${article.slug}` },
          ]}
        />
        <PageHeader title={article.title[locale]} />
        <article className="flex flex-col gap-4">
          {article.blocks.map((block, index) => {
            if (block.kind === "h") {
              return (
                <h2 key={index} className="type-h3">
                  {block.text[locale]}
                </h2>
              );
            }
            if (block.kind === "code") {
              return (
                <pre
                  key={index}
                  className="overflow-x-auto rounded-panel border border-hairline bg-surface px-4 py-3"
                >
                  <code className="type-data whitespace-nowrap text-fg-secondary">{block.text}</code>
                </pre>
              );
            }
            return (
              <p key={index} className="type-body text-fg">
                {block.text[locale]}
              </p>
            );
          })}
        </article>
        {article.ruleId && (
          <p className="type-data text-fg-muted">
            <span className="label-instr">{t.rule}</span> {article.ruleId}
          </p>
        )}
        <p>
          <Link
            href={withLocale("/tools/vast-validator", locale)}
            className="type-small w-fit rounded-ctl text-fg-secondary underline underline-offset-4 transition-colors duration-150 hover:text-fg"
          >
            {t.check}
          </Link>
        </p>
        <TelegramLead dict={dict} />
      </Section>
      <Footer dict={dict} locale={locale} />
    </main>
  );
}
