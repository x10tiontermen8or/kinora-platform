import test from "node:test";
import assert from "node:assert/strict";

const safeRedirect = (r, fb = "/dashboard") =>
  !r || !r.startsWith("/") || r.startsWith("//") || r.includes("\\") ? fb : r;

test("allows relative app paths", () => {
  assert.equal(safeRedirect("/discover?q=CAD"), "/discover?q=CAD");
});

test("blocks protocol-relative and external redirects", () => {
  assert.equal(safeRedirect("//evil.example"), "/dashboard");
  assert.equal(safeRedirect("https://evil.example"), "/dashboard");
});
