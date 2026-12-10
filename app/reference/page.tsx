import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/i18n/server";
import { withLocale } from "@/lib/i18n/locale";
import { publicMetadata } from "@/lib/seo";
import { REFERENCE_ARTICLES, type ReferenceGroup } from "@/lib/reference/articles";
import { AppTopBar } from "@/components/AppTopBar";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Footer } from "@/components/ui/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { CELL, FIT, HEAD, ROW, TableFrame, TableHead } from "@/components/ui/Table";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return publicMetadata(
    locale,
    "/reference",
    dict.reference.metaTitle,
    dict.reference.metaDescription,
  );
}

/**
 * The VAST reference index (ADR-0041). A table, not a card grid: a topic has
 * no serving state, so the rows carry no rail.
 */
export default async function ReferenceIndexPage() {
  const { locale, dict } = await getDict();
  const t = dict.reference;
  const groupLabel: Record<ReferenceGroup, string> = {
    guide: t.guide,
    error: t.error,
  };

  return (
    <main className="flex flex-1 flex-col">
      <AppTopBar />
      <Section tone="ground" pad="md" width="default" innerClassName="flex flex-col gap-8">
        <Breadcrumb
          locale={locale}
          label={dict.nav.trail}
          items={[
            { name: dict.nav.home, path: "/" },
            { name: t.nav, path: "/reference" },
          ]}
        />
        <PageHeader title={t.title} />
        <TableFrame>
          <table className="w-full border-collapse">
            <TableHead>
              <th scope="col" className={HEAD}>
                {t.topic}
              </th>
              <th scope="col" className={`${HEAD} ${FIT}`}>
                {t.section}
              </th>
            </TableHead>
            <tbody>
              {REFERENCE_ARTICLES.map((article) => (
                <tr key={article.slug} className={ROW}>
                  <td className={CELL}>
                    <Link
                      href={withLocale(`/reference/${article.slug}`, locale)}
                      className="type-small w-fit rounded-ctl underline underline-offset-4 transition-colors duration-150 hover:text-fg"
                    >
                      {article.title[locale]}
                    </Link>
                  </td>
                  <td className={`${CELL} ${FIT} type-small text-fg-muted`}>
                    {groupLabel[article.group]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableFrame>
      </Section>
      <Footer dict={dict} locale={locale} />
    </main>
  );
}
