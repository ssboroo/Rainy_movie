import test from "node:test";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/lib/upcoming.ts", import.meta.url), "utf8");
const { countdown, trailerKey } = await import("data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(source)));

test("countdown rolls over at midnight UTC", () => {
  const now = Date.parse("2026-12-31T23:59:59Z");
  assert.equal(countdown("2027-01-01", "mn", now), "1 хоногийн дараа");
  assert.equal(countdown("2026-12-31", "en", now), "");
  assert.equal(countdown("2027-01-02", "ru", now), "Через 2 дня");
});

test("only valid YouTube trailers are selected, preferring official videos", () => {
  const video = { site: "YouTube", type: "Trailer", key: "abcdefghijk" };
  assert.equal(trailerKey([{ ...video, type: "Clip" }, { ...video, key: "../" }]), undefined);
  assert.equal(trailerKey([video, { ...video, official: true, key: "12345678901" }]), "12345678901");
});
