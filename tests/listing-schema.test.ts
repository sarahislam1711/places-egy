import { test } from "node:test";
import assert from "node:assert/strict";
import { listingSchema } from "../client/src/lib/schema";

const listing = { id: 1, title: "Office for Rent", price: 100, transaction_type: "rent" };

test("a rented office is not offered as available", () => {
  assert.equal(listingSchema({ ...listing, rental_status: "rented" }).offers.availability, "https://schema.org/OutOfStock");
  assert.equal(listingSchema({ ...listing, rental_status: "available" }).offers.availability, "https://schema.org/InStock");
  assert.equal(listingSchema(listing).offers.availability, "https://schema.org/InStock");
});
