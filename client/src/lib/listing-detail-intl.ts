// Labels for the listing page in English, Chinese and Turkish (19 Dec).
// English is DETAIL_EN below; Chinese and Turkish are `detail` in
// lib/intl/zh.ts and lib/intl/tr.ts (same shape, ListingDetailText). Arabic
// keeps its own branch (lib/listing-detail-ar.ts).
// Keep free of "@/" imports.

import type { ListingDetailText } from "./intl/types";

const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

export const DETAIL_EN: ListingDetailText = {
  home: "Home",
  listings: "Listings",
  loading: "Loading",
  bookViewing: "Book a viewing",
  viewingNudgeTitle: "Like this office?",
  viewingNudgeText: "Book a free viewing. An advisor arranges the visit and sends you similar offices nearby.",
  perMonth: " / month",
  total: "Total",
  outdoorLine: ({ indoor, extra, extraSize, rate, amount, cur }) =>
    `Indoor (${indoor} m²) · + ${extra} ${extraSize} m² at ${rate} ${cur}/m²: ${amount} ${cur}`,
  approx: ({ egp, total, rate, date }) => `≈ ${egp}${total ? " total" : ""} at ${rate} EGP/USD${date ? ` (${date})` : ""}`,
  prevImage: "Previous image",
  nextImage: "Next image",
  image: (i) => `Image ${i}`,
  showImage: (i) => `Show image ${i}`,
  aboutUnit: "About this unit",
  descriptionInEnglish: "",
  unitDetails: "Unit details",
  labels: {
    project: "Project",
    location: "Location",
    area: "Area",
    building: "Building",
    street: "Street",
    propertyType: "Property type",
    subtype: "Subtype",
    developer: "Developer",
    builtUp: "Built-up area",
    pricePerM2: "Price per m²",
    maintenanceFees: "Maintenance Fees",
    maintenance: "Maintenance",
    floor: "Floor",
    parking: "Parking spots",
    delivery: "Delivery date",
    handover: "Handover condition",
  },
  extraAreaLabel: (type) => (type === "outdoor" ? "Outdoor area" : cap(type)),
  extraAreaWord: (type) => type,
  atRate: (rate, cur) => ` at ${rate} ${cur}/m²`,
  propertyType: (v) => v,
  maintenanceStatus: (v) => v,
  maintenanceOn: (extra, area) => ` (on indoor + ${extra}: ${area} m²)`,
  interested: "Interested in this unit?",
  talkAdvisor: "Talk to a PLACES advisor",
  talkAdvisorLead: "Get more details, schedule a viewing, or ask about availability.",
  callUs: "Call us",
  whatsapp: "WhatsApp",
  notRightUnit: "Not the right unit?",
  sendRequirements: "Send your requirements",
  bookCall: "Or book a 30-min call",
  backToListings: "Back to all listings",
  notRightFit: "Not the right fit?",
  similarUnits: "Check out similar units",
  seeAll: (heading) => `See all ${heading}`,
  viewAllListings: "View all listings",
  viewUnit: "View unit",
  whatsappMessage: (title) => `Hi, I'm interested in the ${title} listing on PLACES.`,
};
