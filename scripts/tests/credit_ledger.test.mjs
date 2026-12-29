import test from "node:test";
import assert from "node:assert/strict";

test("balance equals earned minus spent", () => {
  const tx = [100, 40, -35, 20, -15];
  const balance = tx.reduce((a, b) => a + b, 0);
  const earned = tx.filter((n) => n > 0).reduce((a, b) => a + b, 0);
  const spent = tx.filter((n) => n < 0).reduce((a, b) => a + Math.abs(b), 0);
  assert.equal(balance, 110);
  assert.equal(earned - spent, balance);
});

test("empty ledger starts at zero", () => {
  assert.equal([].reduce((a, b) => a + b, 0), 0);
});
