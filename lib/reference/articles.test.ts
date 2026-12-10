import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ALL_RULES } from "@/lib/vast-inspect/rules";
import { REFERENCE_ARTICLES, referenceArticle, referencePaths } from "./articles";

describe("reference articles", () => {
  it("gives every page both languages, a date, and a unique slug", () => {
    const slugs = new Set<string>();
    for (const article of REFERENCE_ARTICLES) {
      assert.equal(slugs.has(article.slug), false);
      slugs.add(article.slug);
      assert.match(article.updated, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(article.title.ru.length > 0);
      assert.ok(article.title.en.length > 0);
      assert.ok(article.description.ru.length > 0);
      assert.ok(article.description.en.length > 0);
      assert.ok(article.blocks.length > 0);
      for (const block of article.blocks) {
        if (block.kind === "code") {
          assert.ok(block.text.length > 0);
        } else {
          assert.ok(block.text.ru.length > 0);
          assert.ok(block.text.en.length > 0);
        }
      }
    }
  });

  it("cites a rule the validator actually runs", () => {
    const ids = new Set(ALL_RULES.map((rule) => rule.id));
    for (const article of REFERENCE_ARTICLES) {
      if (!article.ruleId) continue;
      assert.equal(ids.has(article.ruleId), true, article.ruleId);
    }
  });

  it("lists the index and every article for the sitemap", () => {
    const paths = referencePaths();
    assert.equal(paths[0].path, "/reference");
    assert.equal(paths.length, REFERENCE_ARTICLES.length + 1);
    assert.equal(referenceArticle("missing-version")?.ruleId, "VAST-version-attribute");
    assert.equal(referenceArticle("no-such-page"), undefined);
  });
});
