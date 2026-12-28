import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { TEAM, teamId } from "../client/src/lib/team";
import { BLOG_AUTHORS, BLOG_REVIEWERS, blogAuthorSchema, blogReviewedPageSchema } from "../client/src/lib/blog-authors";
import { aboutPageSchema } from "../client/src/lib/schema";
import { utcDate } from "../client/src/lib/utc-date";

test("team: every card has its own anchor and a real photo", () => {
  assert.equal(new Set(TEAM.map((m) => teamId(m.name))).size, TEAM.length);
  for (const m of TEAM) assert.ok(existsSync(`client/public${m.image}`), m.image);
});

test("blog authors are on the team page under the same id", () => {
  const ids = TEAM.map((m) => teamId(m.name));
  for (const id of Object.keys(BLOG_AUTHORS)) assert.ok(ids.includes(id), id);
  for (const a of Object.values(BLOG_AUTHORS)) {
    const member = TEAM.find((m) => teamId(m.name) === a.id)!;
    assert.equal(a.title.en, `${member.title}, PLACES`);
    assert.ok(existsSync(`client/public${a.image}`), a.image);
  }
});

test("co-founders review every post; no sameAs without a LinkedIn link", () => {
  const page = blogReviewedPageSchema("https://places-egy.com/blog/x", "en");
  assert.deepEqual(page.reviewedBy.map((r) => r.name), ["Ahmed Eslam", "Mohamed Safwat"]);
  assert.equal(BLOG_REVIEWERS.length, 2);
  assert.ok("sameAs" in blogAuthorSchema(BLOG_AUTHORS["ahmed-eslam"], "en"));
  assert.ok(!("sameAs" in blogAuthorSchema(BLOG_AUTHORS["omar-gamal"], "en")));
});

test("about page lists the team as people, founders left to the organization block", () => {
  const people = aboutPageSchema().mainEntity.employee;
  assert.equal(people.length, TEAM.filter((m) => m.title !== "Co-Founder").length);
  for (const p of people) {
    assert.equal(p["@type"], "Person");
    assert.doesNotMatch(p.image, /\s/);
  }
});

test("WordPress times are marked as UTC once", () => {
  assert.equal(utcDate("2026-12-25T11:27:42"), "2026-12-25T11:27:42Z");
  assert.equal(utcDate("2026-12-25T11:27:42Z"), "2026-12-25T11:27:42Z");
  assert.equal(utcDate("2026-12-25T11:27:42+02:00"), "2026-12-25T11:27:42+02:00");
  assert.equal(utcDate("2026-12-25"), "2026-12-25");
});
