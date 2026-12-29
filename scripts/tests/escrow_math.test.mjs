import test from "node:test";
import assert from "node:assert/strict";

const calc = (amt) => {
  if (!Number.isFinite(amt) || amt <= 0) throw new Error("invalid");
  const m = Math.round(amt);
  const fee = Math.round(m * 0.05);
  const gst = Math.round(fee * 0.18);
  return { m, fee, gst, total: m + fee + gst };
};

test("₹10,000 milestone computes ₹500 fee and ₹90 GST", () => {
  assert.deepEqual(calc(10000), { m: 10000, fee: 500, gst: 90, total: 10590 });
});

test("negative milestone amount throws", () => {
  assert.throws(() => calc(-500));
  assert.throws(() => calc(0));
});
