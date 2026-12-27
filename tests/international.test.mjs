import test from "node:test";
import assert from "node:assert/strict";
import { register } from "tsx/esm/api";
register();
const { alternates, locales, localized } = await import("../src/i18n/routing.ts");
const { sitemapIndex, sitemapPart } = await import("../src/lib/sitemap.ts");

test("locale links keep filters and anchors, never double-prefix a path", () => {
  assert.equal(localized("ko","/"),"/ko");
  assert.equal(localized("ru","/zh/series/3?season=1#episodes"),"/ru/series/3?season=1#episodes");
  assert.equal(localized("zh","/zh"),"/zh");
  assert.equal(localized("mn","https://example.org"),"https://example.org");
});
test("every language references itself and all its counterparts", () => {
  for (const locale of locales) {
    const page = alternates(locale,"/kino/demo");
    assert.equal(page.canonical,page.languages[locale === "zh" ? "zh-Hans" : locale]);
    assert.equal(Object.keys(page.languages).length,6);
    assert.equal(page.languages["x-default"],"https://kinomon.cc/mn/kino/demo");
  }
});
test("sitemap shards contain canonical escaped URLs for all languages", () => {
  assert.equal(sitemapIndex(4255).match(/<sitemap>/g).length,9);
  assert.equal(sitemapIndex(500).match(/<sitemap>/g).length,1);
  const xml = sitemapPart(false,[{slug:"a&b"}]);
  assert.equal(xml.match(/<url>/g).length,5);
  assert.ok(xml.includes("/ko/kino/a%26b"));
});
