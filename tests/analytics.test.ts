import { test } from "node:test";
import assert from "node:assert/strict";
import { trackEvent } from "../client/src/lib/analytics";

function sentParams(params: Record<string, unknown>): Record<string, unknown> {
  const calls: unknown[][] = [];
  const g = globalThis as unknown as { window?: unknown };
  g.window = { gtag: (...args: unknown[]) => calls.push(args) };
  try {
    trackEvent("test_event", params);
  } finally {
    delete g.window;
  }
  assert.equal(calls.length, 1);
  return calls[0][2] as Record<string, unknown>;
}

test("button labels never reach GA4 under campaign parameter names", () => {
  assert.deepEqual(
    sentParams({ source: "footer", medium: "website", campaign: "contact_page", content: "talk_to_us", term: "x" }),
    { cta_source: "footer", cta_medium: "website", cta_campaign: "contact_page", cta_content: "talk_to_us", cta_term: "x" },
  );
});

test("other event parameters are sent unchanged", () => {
  assert.deepEqual(sentParams({ listing_id: 5, lang: "ar" }), { listing_id: 5, lang: "ar" });
});
