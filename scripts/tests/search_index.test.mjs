import test from "node:test";
import assert from "node:assert/strict";

const matchScore = (q, fields) => {
  const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return 1;
  const hay = fields.join(" ").toLowerCase();
  return tokens.every((t) => hay.includes(t))
    ? tokens.reduce((s, t) => s + (fields.some((f) => f.toLowerCase().startsWith(t)) ? 3 : 1), 0)
    : 0;
};

test("prefix match scores higher than substring match", () => {
  assert.ok(matchScore("esp", ["ESP32 IoT"]) > matchScore("esp", ["Hardware ESP32"]));
  assert.equal(matchScore("rust", ["ESP32 IoT"]), 0);
});
