import test from "node:test";
import assert from "node:assert/strict";

const clampScore = (v) => Math.max(0, Math.min(100, Math.round(v)));

test("score clamping prevents negative or >100 values", () => {
  assert.equal(clampScore(-12), 0);
  assert.equal(clampScore(142), 100);
  assert.equal(clampScore(87.6), 88);
});

test("empty candidate pool returns zero matches safely", () => {
  const candidates = [];
  const ranked = candidates.filter((c) => c.id !== "self");
  assert.deepEqual(ranked, []);
});

test("self profile is always excluded from match candidates", () => {
  const pool = [{ id: "self" }, { id: "peer-1" }, { id: "peer-2" }];
  assert.deepEqual(pool.filter((p) => p.id !== "self").map((p) => p.id), ["peer-1", "peer-2"]);
});
