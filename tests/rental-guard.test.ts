import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { RENTED_DAY_LIMIT, RENTED_LIMIT, RENTED_WINDOW_MS, recordRentalChange, rentedProblem, resetRentalGuard } from "../server/rental-guard";
import { humanizeError } from "../client/src/lib/error-messages";

const free = { rental_status: "available", rental_start: null };
const rented = { rental_status: "rented", rental_start: "2026-12-31" };
const source = { ip: null, userAgent: null };
const T = 1_800_000_000_000;

beforeEach(resetRentalGuard);

test("marking an office Rented needs the date", () => {
  assert.match(rentedProblem(free, { rental_status: "rented", rental_start: null }, T)!.message, /Rented since/);
  assert.equal(rentedProblem(free, rented, T), null);
});

test("the 122 offices already rented without a date can still be edited", () => {
  assert.equal(rentedProblem({ rental_status: "rented" }, { rental_status: "rented", rental_start: null }, T), null);
});

test("a run like 27 Dec stops at the limit, then opens again after 10 minutes", async () => {
  let saved = 0;
  for (let i = 0; i < 122; i++) {
    const now = T + i * 1000;
    if (rentedProblem(free, rented, now)) continue;
    await recordRentalChange(i + 1, free, rented, source, now);
    saved++;
  }
  assert.equal(saved, RENTED_LIMIT);
  const stopped = rentedProblem(free, rented, T + 122_000)!;
  assert.equal(stopped.bulk, true);
  assert.equal(humanizeError(stopped.message), stopped.message);
  assert.equal(rentedProblem(free, rented, T + RENTED_WINDOW_MS + 60_000), null);
});

test("a slow run stops at the daily limit", async () => {
  let saved = 0;
  for (let i = 0; i < 100; i++) {
    const now = T + i * 2 * 60_000;
    if (rentedProblem(free, rented, now)) continue;
    await recordRentalChange(i + 1, free, rented, source, now);
    saved++;
  }
  assert.equal(saved, RENTED_DAY_LIMIT);
});

test("setting offices back to Available is never limited and gives the count back", async () => {
  for (let i = 1; i <= RENTED_LIMIT; i++) await recordRentalChange(i, free, rented, source, T);
  assert.equal(rentedProblem(rented, free, T), null);
  await recordRentalChange(1, rented, free, source, T);
  assert.equal(rentedProblem(free, rented, T), null);
});
