import test from "node:test";
import assert from "node:assert/strict";
import { isHotdeskEligible } from "../server/hotdesk";

test("only real rent listings are for Hotdesk", () => {
  assert.equal(isHotdeskEligible({ transaction_type: "rent", is_test: false }), true);
  assert.equal(isHotdeskEligible({ transaction_type: "sale", is_test: false }), false);
  assert.equal(isHotdeskEligible({ transaction_type: "income", is_test: false }), false);
  assert.equal(isHotdeskEligible({ transaction_type: "rent", is_test: true }), false);
});
