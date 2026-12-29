import test from "node:test";
import assert from "node:assert/strict";

const toSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

test("normalizes spaces and symbols into clean slugs", () => {
  assert.equal(toSlug("IIT Bombay Maker Circle!"), "iit-bombay-maker-circle");
});

test("strips leading and trailing hyphens", () => {
  assert.equal(toSlug("  ---KINORA--- "), "kinora");
});
