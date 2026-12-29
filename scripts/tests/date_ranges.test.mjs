import test from "node:test";
import assert from "node:assert/strict";

const inWindow = (ts, days, now) => days === null || ts >= now - days * 86_400_000;

test("filters timestamps relative to reference time", () => {
  const now = Date.UTC(2026, 11, 29);
  assert.equal(inWindow(now - 3 * 86_400_000, 7, now), true);
  assert.equal(inWindow(now - 10 * 86_400_000, 7, now), false);
  assert.equal(inWindow(now - 10 * 86_400_000, 30, now), true);
  assert.equal(inWindow(now - 400 * 86_400_000, null, now), true);
});
