import type { Dict } from "@/lib/i18n/dictionaries";
import { telegramLeadUrl } from "@/lib/beta-access";

/**
 * The closed-beta request, on the public pages a search visitor actually lands
 * on (ADR-0040). One text link — not a second button, so it spends none of the
 * accent. The sentence in the chat is fixed; the label is the page's language.
 *
 * `fg-secondary` on `surface` is 7.00:1 (app/globals.css), which is where the
 * landing hero, the validator and the generator's stage sit.
 */
export function TelegramLead({ dict, className = "" }: { dict: Dict; className?: string }) {
  return (
    <p className={className}>
      <a
        href={telegramLeadUrl()}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-block w-fit rounded-ctl type-small text-fg-secondary underline underline-offset-4 transition-colors duration-150 hover:text-fg"
      >
        {dict.access.contact}
      </a>
    </p>
  );
}
