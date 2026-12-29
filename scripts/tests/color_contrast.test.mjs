import test from "node:test";
import assert from "node:assert/strict";

const lum = (hex) => {
  const h = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => {
    const s = parseInt(h.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

test("Dark and Light primary text exceed WCAG AAA (>= 7:1)", () => {
  assert.ok(ratio("#f5f5f4", "#0b0d10") >= 7);
  assert.ok(ratio("#111318", "#f6f6ef") >= 7);
});
