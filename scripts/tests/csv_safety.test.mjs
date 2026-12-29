import test from "node:test";
import assert from "node:assert/strict";

const esc = (v) => {
  const raw = String(v ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replace(/"/g, '""') + '"';
};

test("quotes formulas starting with =, +, -, @", () => {
  assert.equal(esc("=SUM(A1:A2)"), `"'=SUM(A1:A2)"`);
  assert.equal(esc("@cmd"), `"'@cmd"`);
});

test("doubles embedded quotes cleanly", () => {
  assert.equal(esc('a "b" c'), '"a ""b"" c"');
});
