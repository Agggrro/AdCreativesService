import Link from "next/link";
import type { Dict } from "@/lib/i18n/dictionaries";
import { withLocale, type Locale } from "@/lib/i18n/locale";
import { Container } from "@/components/ui/Container";

/**
 * The site footer: a copyright and the public pages (ADR-0037, ADR-0041).
 * The two tools are named here the way the bar's dropdown names them. The
 * reference is the fourth link: it is a public page, and the bar does not
 * carry it.
 */
export function Footer({ dict, locale }: { dict: Dict; locale: Locale }) {
  return (
    <footer className="border-t border-hairline bg-ground">
      <Container
        width="wide"
        className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8"
      >
        <span className="type-caption text-fg-muted">
          {dict.footer.rights}
        </span>
        <nav aria-label={dict.footer.nav} className="flex flex-wrap gap-x-6">
          <FooterLink href={withLocale("/catalog", locale)}>{dict.nav.catalog}</FooterLink>
          <FooterLink href={withLocale("/tools/vast-validator", locale)}>
            {dict.tools.validatorName}
          </FooterLink>
          <FooterLink href={withLocale("/tools/vast-generator", locale)}>
            {dict.tools.generatorName}
          </FooterLink>
          <FooterLink href={withLocale("/reference", locale)}>{dict.reference.nav}</FooterLink>
        </nav>
      </Container>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="type-small w-fit rounded-ctl py-2 text-fg-secondary transition-colors duration-150 hover:text-fg"
    >
      {children}
    </Link>
  );
}
