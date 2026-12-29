import test from "node:test";
import assert from "node:assert/strict";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

test("recognizes valid UUIDs and rejects short ids", () => {
  assert.equal(UUID.test("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(UUID.test("ex-2"), false);
});
