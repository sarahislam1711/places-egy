import { test } from "node:test";
import assert from "node:assert/strict";
import { detectVisitSource } from "../client/src/lib/visit-source";
import { buttonLabel, formLabel, pageLabel, sourceLabel } from "../client/src/lib/lead-labels";
import { contactKind } from "../client/src/lib/contact-clicks";
import { manualLeadSchema } from "../server/lead-schema";

const from = (search: string, referrer = "") => {
  const v = detectVisitSource(search, referrer, "places-egy.com");
  return sourceLabel(v?.utm_source, v?.utm_medium);
};

test("the visitor's source is named in plain words", () => {
  assert.equal(from("?utm_source=chatgpt.com"), "ChatGPT");
  assert.equal(from("", "https://chatgpt.com/"), "ChatGPT");
  assert.equal(from("", "https://www.google.com.eg/"), "Google search");
  assert.equal(from("", "android-app://com.google.android.googlequicksearchbox/"), "Google search");
  assert.equal(from("", "https://gemini.google.com/"), "Gemini");
  assert.equal(from("", "https://www.perplexity.ai/"), "Perplexity");
  assert.equal(from("?gclid=abc", "https://www.google.com/"), "Google Ads");
  assert.equal(from("?utm_source=google&utm_medium=gbp"), "Google Business Profile");
  assert.equal(from("", "https://l.instagram.com/"), "Instagram");
  assert.equal(from("", "https://lm.facebook.com/"), "Facebook");
  assert.equal(from("", "https://mail.google.com/"), "Email");
  assert.equal(from("", "https://www.hotdesk.com/"), "Hotdesk");
  assert.equal(from("", "https://example.com/post"), "example.com");
  assert.equal(from("?utm_source=august_flyer"), "August Flyer");
});

test("no clue is Unknown, and our own pages are not a source", () => {
  assert.equal(from(""), "Unknown");
  assert.equal(from("", "https://www.places-egy.com/blog"), "Unknown");
  assert.equal(sourceLabel(null), "Unknown");
});

test("a campaign tag wins over the linking site, and ad click ids are not kept", () => {
  assert.equal(from("?utm_source=linkedin", "https://www.google.com/"), "LinkedIn");
  assert.deepEqual(detectVisitSource("?gclid=secret", "", "places-egy.com"), { utm_source: "google", utm_medium: "cpc" });
});

test("forms, buttons and pages read as words", () => {
  assert.equal(formLabel("corner_popup"), "Homepage popup");
  assert.equal(formLabel("tool_sale_tax_result"), "Property sale tax calculator (to see the result)");
  assert.equal(formLabel("some_new_form"), "Some New Form");
  assert.equal(buttonLabel("page_top"), "Button at the top of the page");
  assert.equal(pageLabel("/"), "Homepage");
  assert.equal(pageLabel("/ar"), "Homepage (Arabic)");
  assert.equal(pageLabel("https://places-egy.com/listings/123-mivida-tower?x=1"), "Listing 123: Mivida Tower");
  assert.equal(pageLabel("/ar/tools/salary-calculator"), "Tool: Salary Calculator (Arabic)");
});

test("only links to the PLACES number count as WhatsApp or phone clicks", () => {
  assert.equal(contactKind("https://wa.me/201063618217?text=Hi"), "whatsapp");
  assert.equal(contactKind("tel:+201063618217"), "call");
  assert.equal(contactKind("tel:01063618217"), "call");
  assert.equal(contactKind("https://wa.me/?text=share"), null);
  assert.equal(contactKind("tel:+201000000000"), null);
});

test("a lead added by hand needs a known source and one way to reach the person", () => {
  const ok = (l: unknown) => manualLeadSchema.safeParse(l).success;
  assert.ok(ok({ name: "Sample", source: "hotdesk", phone: "0100" }));
  assert.ok(ok({ name: "Sample", source: "phone", email: "a@example.com", phone: "" }));
  assert.ok(!ok({ name: "Sample", source: "hotdesk" }));
  assert.ok(!ok({ name: "Sample", source: "made_up", phone: "0100" }));
});
