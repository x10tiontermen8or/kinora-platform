import test from "node:test";
import assert from "node:assert/strict";

const key = (scope, parts) => [scope, ...parts].map((x) => x.toLowerCase().replace(/[^a-z0-9_-]/g, "")).join(":");

test("builds stable deterministic idempotency keys", () => {
  assert.equal(key("CREDIT", ["ex-2", "u 1"]), "credit:ex-2:u1");
  assert.equal(key("CREDIT", ["ex-2", "u 1"]), key("credit", ["EX-2", "u1"]));
});
