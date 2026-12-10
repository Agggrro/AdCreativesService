import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { telegramLeadUrl } from "./beta-access";
import {
  absolutePublicUrl,
  jsonLdScript,
  publicMetadata,
  softwareApplicationLd,
} from "./seo";

describe("absolutePublicUrl", () => {
  it("keeps the English address bare and the Russian one on hl=ru", () => {
    const previous = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://creosmith.com";
    try {
      assert.equal(absolutePublicUrl("/", "en"), "https://creosmith.com");
      assert.equal(absolutePublicUrl("/", "ru"), "https://creosmith.com/?hl=ru");
      assert.equal(
        absolutePublicUrl("/tools/vast-validator", "en"),
        "https://creosmith.com/tools/vast-validator",
      );
      assert.equal(
        absolutePublicUrl("/tools/vast-validator", "ru"),
        "https://creosmith.com/tools/vast-validator?hl=ru",
      );
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });
});

describe("publicMetadata", () => {
  it("canonicalises English, including hl=en, to the bare address and Russian to itself", () => {
    const previous = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://creosmith.com";
    try {
      const en = publicMetadata("en", "/catalog", "Catalog", "Templates");
      const ru = publicMetadata("ru", "/catalog", "Каталог", "Шаблоны");
      assert.equal(en.alternates?.canonical, "https://creosmith.com/catalog");
      assert.equal(ru.alternates?.canonical, "https://creosmith.com/catalog?hl=ru");
      const languages = en.alternates?.languages;
      assert.equal(languages?.en, "https://creosmith.com/catalog");
      assert.equal(languages?.ru, "https://creosmith.com/catalog?hl=ru");
      assert.equal(languages?.["x-default"], "https://creosmith.com/catalog");
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });
});

describe("softwareApplicationLd", () => {
  it("names a free tool and does not invent a rating", () => {
    const ld = softwareApplicationLd({
      name: "VAST validator",
      description: "Check a tag.",
      url: "https://creosmith.com/tools/vast-validator",
    });
    assert.equal(ld["@type"], "SoftwareApplication");
    assert.equal((ld.offers as { price: string }).price, "0");
    assert.equal("aggregateRating" in ld, false);
    assert.equal("review" in ld, false);
    assert.equal(jsonLdScript({ name: "</script>" }).includes("</script>"), false);
  });
});

describe("telegramLeadUrl", () => {
  it("opens the admin chat with the request already written", () => {
    const url = new URL(telegramLeadUrl());
    assert.equal(url.hostname, "t.me");
    assert.equal(url.pathname, "/agggrro");
    assert.equal(url.searchParams.get("text"), "Нужен доступ к CreoSmith.");
  });
});
