import test from "node:test";
import assert from "node:assert/strict";

const friendly = (msg) => {
  const u = (msg ?? "").toUpperCase();
  if (u.includes("23505")) return "duplicate";
  if (u.includes("42501")) return "forbidden";
  return "generic";
};

test("maps standard Postgres error codes", () => {
  assert.equal(friendly("duplicate key value violates unique constraint (23505)"), "duplicate");
  assert.equal(friendly("permission denied (42501)"), "forbidden");
  assert.equal(friendly("unknown"), "generic");
});
