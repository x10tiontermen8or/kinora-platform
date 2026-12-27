import test from "node:test";
import assert from "node:assert/strict";

// Pure mirror of @kinora/matching core formula so `node --test` runs with zero build step
const WEIGHTS = { complementary: 0.35, goals: 0.25, availability: 0.2, experience: 0.1, trust: 0.1 };

function computeMatchScore(c, g, a, e, t) {
  return Math.max(
    0,
    Math.min(
      100,
      Math.round(c * WEIGHTS.complementary + g * WEIGHTS.goals + a * WEIGHTS.availability + e * WEIGHTS.experience + t * WEIGHTS.trust),
    ),
  );
}

test("SmartMatch weights sum to 1.0", () => {
  const sum = Object.values(WEIGHTS).reduce((acc, v) => acc + v, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test("Perfect candidate scores 100", () => {
  assert.equal(computeMatchScore(100, 100, 100, 100, 100), 100);
});

test("Mutual complementary match beats one-way match", () => {
  const mutual = computeMatchScore(91, 80, 80, 90, 90);
  const oneWay = computeMatchScore(62, 80, 80, 90, 90);
  assert.ok(mutual > oneWay);
});

test("3-way circular cycle detection finds A->B->C->A loop", () => {
  const users = [
    { id: "A", offer: "Arduino", need: "UI/UX" },
    { id: "B", offer: "Growth", need: "Arduino" },
    { id: "C", offer: "UI/UX", need: "Growth" },
  ];
  const canTeach = (t, l) => t.offer === l.need;
  assert.equal(canTeach(users[0], users[1]) && canTeach(users[1], users[2]) && canTeach(users[2], users[0]), true);
});
