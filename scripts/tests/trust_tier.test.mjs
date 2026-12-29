import test from "node:test";
import assert from "node:assert/strict";

const tier = (swaps, rel) => {
  if (swaps >= 15 && rel >= 95) return "ANCHOR";
  if (swaps >= 6 && rel >= 88) return "TRUSTED";
  if (swaps >= 1 && rel >= 75) return "VERIFIED";
  return "NEWCOMER";
};

test("tier boundaries resolve cleanly", () => {
  assert.equal(tier(0, 100), "NEWCOMER");
  assert.equal(tier(1, 80), "VERIFIED");
  assert.equal(tier(6, 90), "TRUSTED");
  assert.equal(tier(20, 97), "ANCHOR");
});
