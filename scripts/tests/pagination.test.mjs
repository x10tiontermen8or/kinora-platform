import test from "node:test";
import assert from "node:assert/strict";

const clampPage = (page, limit, max = 100) => {
  const p = page >= 1 ? Math.floor(page) : 1;
  const l = Math.min(max, limit >= 1 ? Math.floor(limit) : 20);
  return { p, l, offset: (p - 1) * l };
};

test("clamps oversized limits and negative pages", () => {
  assert.deepEqual(clampPage(-2, 500), { p: 1, l: 100, offset: 0 });
  assert.deepEqual(clampPage(3, 10), { p: 3, l: 10, offset: 20 });
});
