import test from "node:test";
import assert from "node:assert/strict";

const findCycle = (users) => {
  const [a, b, c] = users;
  return a.offer === b.need && b.offer === c.need && c.offer === a.need;
};

test("valid 3-way cycle returns true", () => {
  assert.equal(
    findCycle([
      { offer: "CAD", need: "React" },
      { offer: "SEO", need: "CAD" },
      { offer: "React", need: "SEO" },
    ]),
    true,
  );
});

test("broken 3-way cycle returns false", () => {
  assert.equal(
    findCycle([
      { offer: "CAD", need: "React" },
      { offer: "Python", need: "CAD" },
      { offer: "React", need: "SEO" },
    ]),
    false,
  );
});
