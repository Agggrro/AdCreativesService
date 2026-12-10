import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hrefWithLocale,
  localeFromQuery,
  resolveLocale,
  withLocale,
} from "./locale";

describe("localeFromQuery", () => {
  it("accepts the two shipped languages and nothing else", () => {
    assert.equal(localeFromQuery("ru"), "ru");
    assert.equal(localeFromQuery("en"), "en");
    assert.equal(localeFromQuery("RU"), null);
    assert.equal(localeFromQuery("fr"), null);
    assert.equal(localeFromQuery(""), null);
    assert.equal(localeFromQuery(null), null);
  });
});

describe("resolveLocale", () => {
  it("lets a valid hl win over the cookie", () => {
    assert.equal(resolveLocale("en", "ru", null), "en");
    assert.equal(resolveLocale("ru", null, null), "ru");
  });

  it("falls through cookie, legacy cookie, then English", () => {
    assert.equal(resolveLocale(null, "ru", null), "ru");
    assert.equal(resolveLocale("nope", null, "ru"), "ru");
    assert.equal(resolveLocale(null, "fr", "de"), "en");
    assert.equal(resolveLocale(null, null, null), "en");
  });
});

describe("withLocale", () => {
  it("adds hl=ru and keeps an existing query", () => {
    assert.equal(withLocale("/catalog", "ru"), "/catalog?hl=ru");
    assert.equal(
      withLocale("/tools/vast-validator?tag=https%3A%2F%2Fexample.com", "ru"),
      "/tools/vast-validator?tag=https%3A%2F%2Fexample.com&hl=ru",
    );
  });

  it("leaves English links bare", () => {
    assert.equal(withLocale("/catalog", "en"), "/catalog");
    assert.equal(withLocale("/?t=duel", "en"), "/?t=duel");
  });
});

describe("hrefWithLocale", () => {
  it("writes hl for both languages and keeps the rest of the query", () => {
    assert.equal(
      hrefWithLocale("/tools/vast-validator", "tag=abc", "en"),
      "/tools/vast-validator?tag=abc&hl=en",
    );
    assert.equal(hrefWithLocale("/", "", "ru"), "/?hl=ru");
    assert.equal(hrefWithLocale("/catalog", "?hl=ru", "en"), "/catalog?hl=en");
  });
});
