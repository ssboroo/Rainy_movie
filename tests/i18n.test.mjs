import test from "node:test";
import assert from "node:assert/strict";
import { register } from "tsx/esm/api";
register();
const { languages, messages, translate } = await import("../src/i18n/messages.ts");
const { movieGenres } = await import("../src/lib/movie-genres.ts");
const { seriesGenres, showGenres, tvCountries } = await import("../src/lib/tv-catalog.ts");

test("five locales preserve numbers and use the original for unknown content", () => {
  assert.deepEqual(Object.keys(languages), ["mn", "en", "ru", "zh", "ko"]);
  for (const locale of Object.keys(languages)) {
    for (const source of Object.keys(messages)) {
      const target = translate(locale, source);
      assert.ok(target.trim());
      assert.equal(target.includes("{n}"), source.includes("{n}"));
    }
    assert.equal(translate(locale, "Unknown movie"), "Unknown movie");
    assert.equal(translate(locale, "constructor"), "constructor");
    assert.match(translate(locale, "2026 оны кино"), /2026/);
  }
});

test("all movie and TV filter options have translations", () => {
  for (const options of [movieGenres, seriesGenres, showGenres, tvCountries]) {
    for (const name of Object.values(options)) assert.ok(messages[name], name);
  }
});
