import test from "node:test";
import assert from "node:assert/strict";
import { register } from "tsx/esm/api";
register();
const { pooledUrl, once, runImport, botClass } = await import("../src/lib/runtime-controls.ts");
test("pool keeps credentials, schema and explicit limits", () => {
  const url = new URL(pooledUrl("postgresql://u:p%40ss@localhost/db?schema=films&connection_limit=2"));
  assert.equal(url.password, "p%40ss");
  assert.equal(url.searchParams.get("connection_limit"), "2");
  assert.equal(url.searchParams.get("schema"), "films");
  assert.equal(url.searchParams.get("pool_timeout"), "8");
  assert.equal(new URL(pooledUrl("postgres://localhost/db")).searchParams.get("connection_limit"), "3");
  assert.equal(pooledUrl(undefined), undefined);
});
test("concurrent reads share a result but sequential reads refresh", async () => {
  let calls = 0;
  const read = () => once("test", async () => ++calls);
  assert.deepEqual(await Promise.all([read(),read(),read()]),[1,1,1]);
  assert.equal(await read(),2);
  await assert.rejects(once("test",async () => { throw Error("fail"); }));
  assert.equal(await read(),3);
});
test("overlapping jobs skip and failure releases the slot", async () => {
  await assert.rejects(runImport(async () => {
    assert.equal((await runImport(async () => 1)).skipped,true);
    throw Error("failure");
  }), /failure/);
  assert.equal(await runImport(async () => 42),42);
});
test("user agent categories are approximate", () => {
  assert.equal(botClass("Googlebot/2.1"),"searchBot");
  assert.equal(botClass("curl/8"),"otherBot");
  assert.equal(botClass("Mozilla/5.0"),"other");
});
