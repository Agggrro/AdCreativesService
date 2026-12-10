import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { telegramLeadUrl } from "./beta-access";
import {
  absolutePublicUrl,
  breadcrumbLd,
  jsonLdScript,
  languageAlternates,
  organizationLd,
  publicMetadata,
  sitemapLanguagePair,
  softwareApplicationLd,
  STATIC_PUBLIC_UPDATED,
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
      assert.equal(ru.openGraph?.url, "https://creosmith.com/catalog?hl=ru");
      assert.equal(ru.openGraph?.title, "Каталог");
      assert.equal(ru.openGraph?.locale, "ru_RU");
      assert.equal(en.openGraph?.url, "https://creosmith.com/catalog");
      assert.equal(en.openGraph?.locale, "en_US");
      assert.equal(en.twitter?.title, "Catalog");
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

describe("organization and breadcrumb markup", () => {
  it("names the organization once and does not invent a rating", () => {
    const previous = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://creosmith.com";
    try {
      const ld = organizationLd({ description: "Interactive creatives." });
      assert.equal(ld["@type"], "Organization");
      assert.equal(ld.name, "CreoSmith");
      assert.equal(ld.url, "https://creosmith.com");
      assert.equal("aggregateRating" in ld, false);
      assert.equal("review" in ld, false);
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("lists the trail in order, home first", () => {
    const ld = breadcrumbLd([
      { name: "Home", url: "https://creosmith.com" },
      { name: "Catalog", url: "https://creosmith.com/catalog" },
    ]);
    const items = ld.itemListElement as { position: number; name: string }[];
    assert.equal(ld["@type"], "BreadcrumbList");
    assert.deepEqual(
      items.map((item) => item.position),
      [1, 2],
    );
    assert.equal(items[0].name, "Home");
  });
});

describe("sitemapLanguagePair", () => {
  it("lists both languages with a fixed lastmod and the hreflang pair", () => {
    const previous = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://creosmith.com";
    try {
      const [en, ru] = sitemapLanguagePair({
        path: "/reference",
        lastModified: STATIC_PUBLIC_UPDATED,
        changeFrequency: "monthly",
        priority: 0.6,
      });
      assert.equal(en.url, "https://creosmith.com/reference");
      assert.equal(ru.url, "https://creosmith.com/reference?hl=ru");
      assert.equal(en.lastModified, "2026-12-10");
      assert.equal(ru.lastModified, "2026-12-10");
      assert.deepEqual(en.alternates?.languages, languageAlternates("/reference"));
      assert.equal(en.alternates?.languages?.["x-default"], "https://creosmith.com/reference");
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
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
