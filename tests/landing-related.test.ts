// Area pages link to FAQ topics by id without importing the FAQ text
// (client/src/lib/landing-related.ts). This catches a renamed or removed topic.
import test from "node:test";
import assert from "node:assert/strict";
import { FAQ_SECTIONS } from "../client/src/lib/faq";
import { landingFaqTopics } from "../client/src/lib/landing-related";
import type { DealSlug } from "../client/src/lib/landing-pages";

test("every FAQ topic linked from the area pages exists and has a label", () => {
  const live = new Set(FAQ_SECTIONS.map((s) => `/faqs/${s.id}`));
  for (const deal of ["rent", "buy", "income-property"] satisfies DealSlug[]) {
    const topics = landingFaqTopics(deal);
    assert.equal(topics.length, 4);
    for (const t of topics) {
      assert.ok(live.has(t.path), `${t.path} is not an FAQ page`);
      assert.ok(t.label, `${t.path} has no label`);
    }
  }
});
