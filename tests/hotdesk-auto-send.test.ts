import test from "node:test";
import assert from "node:assert/strict";
import { isHeldBack, isHotdeskEligible } from "../server/hotdesk";

test("offices added before automatic sending stay held back, later ones go", () => {
  assert.equal(isHeldBack(1169), false);
  assert.equal(isHeldBack(1170), true);
  assert.equal(isHeldBack(1259), true);
  assert.equal(isHeldBack(1260), false);
});

test("only real rent listings are for Hotdesk", () => {
  assert.equal(isHotdeskEligible({ transaction_type: "rent", is_test: false }), true);
  assert.equal(isHotdeskEligible({ transaction_type: "sale", is_test: false }), false);
  assert.equal(isHotdeskEligible({ transaction_type: "income", is_test: false }), false);
  assert.equal(isHotdeskEligible({ transaction_type: "rent", is_test: true }), false);
});
