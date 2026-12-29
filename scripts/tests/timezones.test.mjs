import test from "node:test";
import assert from "node:assert/strict";

const shift = (h, off) => ((h + off) % 24 + 24) % 24;
const overlap = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0]));

test("wraps hours past midnight safely", () => {
  assert.equal(shift(22, 5.5), 3.5);
  assert.equal(shift(2, -4), 22);
});

test("computes overlapping hours accurately", () => {
  assert.equal(overlap([9, 17], [13, 20]), 4);
  assert.equal(overlap([8, 12], [14, 18]), 0);
});
