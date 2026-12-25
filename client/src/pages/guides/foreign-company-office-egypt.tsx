import { Link } from "wouter";
import { GuideLayout } from "@/components/guides/GuideLayout";
import {
  HighlightNumber,
  StatCallout,
  KeyInsight,
  ComparisonPanel,
  ProgressTimeline,
  ProgressStep,
} from "@/components/guides/GuideElements";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { faqSchema } from "@/lib/schema";
import { findGuide } from "@/lib/guides";

// Guide 7 (14 Dec 2026): a foreign company opening an office in Egypt. The
// office side of "company registration in egypt", "company formation in
// egypt", "how to establish / register a company in egypt" (Ahrefs, Dec 2026:
// small volumes, no office-side answer ranking). Headings are the questions
// people type or ask an AI assistant, each answered in its first sentence.
// Facts: what places-egy.com already says, plus registration points from
// published legal guides (sources in ~/Downloads/PLACES-SEO/
// PLACES-foreign-company-guide-DRAFT-2026-12-14.md), written as general
// guidance with "confirm with GAFI or a law firm". No deposit sizes, lease
// lengths or exchange-rate practice: not verified (your call, 14 Dec).
// English first; the Arabic, Chinese and Turkish twins are translated from it.
const guide = findGuide("foreign-company-office-egypt")!;

const WORD_COUNT = 1200;

export const FOREIGN_COMPANY_FAQ_EN = [
  {
    question: "Do I need an office to register a company in Egypt?",
    answer:
      "Yes. The registration file at GAFI, the General Authority for Investment and Free Zones, includes a lease for the company's office, whether you set up an Egyptian company, a branch or a representative office. Requirements change, so confirm the current list with GAFI or a law firm before you file.",
  },
  {
    question: "Can a foreign company rent an office in Egypt in US dollars?",
    answer:
      "Yes. Foreign-currency leases are increasingly common for premium offices, and landlords in New Cairo and prime Sheikh Zayed buildings often quote in US dollars. If the rent is set in dollars but paid in Egyptian pounds, agree in writing which exchange rate applies.",
  },
  {
    question: "Can a foreigner own 100% of a company in Egypt?",
    answer:
      "In most sectors, yes. Investment Law 72 of 2017 allows full foreign ownership of an Egyptian company, with a few restricted sectors.",
  },
  {
    question: "How long does it take to open an office in Cairo?",
    answer:
      "Plan 4 to 8 weeks to find the office and sign the lease. A core and shell office then needs 8 to 14 weeks of fit-out; a finished or furnished office lets you move in much sooner.",
  },
  {
    question: "Should a company office in Egypt be administrative or commercial?",
    answer:
      "Administrative. Administrative units are licensed for office work and corporate use, while commercial units are licensed for retail and customer-facing businesses. Check the unit's licence type before you sign.",
  },
  {
    question: "Does Egypt's 2025 rent law affect a new office lease?",
    answer:
      "No. Law 164 of 2025 deals with old-rent contracts from before 1996. An office lease signed today is set by agreement between the landlord and the tenant.",
  },
  {
    question: "Do I pay PLACES to find an office for my company?",
    answer:
      "No. When PLACES represents your company, the landlord pays our fee once the lease is signed, so your company has its own advisor at no cost.",
  },
];

export default function ForeignCompanyOfficeEgyptGuide() {
  return (
    <GuideLayout guide={guide} wordCount={WORD_COUNT}>
      <SchemaMarkup schema={faqSchema(FOREIGN_COMPANY_FAQ_EN)} />

      <p className="lead">
        To open an office in Egypt, a foreign company needs a lease for its
        office as part of its registration file at GAFI, the General
        Authority for Investment and Free Zones. The office should be an
        administrative unit, which is licensed for office work. Most
        companies find and sign an office in Cairo in 4 to 8 weeks, and a
        core and shell unit then needs 8 to 14 weeks of fit-out before the
        team moves in.
      </p>

      <p>
        This guide covers the office side of setting up in Egypt: which
        setup needs what, the lease, admin licensing, rent in US dollars or
        Egyptian pounds, the terms to agree and the timeline. It's written by
        PLACES, an office real estate broker in Cairo. For the registration
        filing itself, work with a law firm or GAFI's Investor Service
        Center, and confirm the current requirements with them before you
        file.
      </p>

      <StatCallout
        value="4–8 weeks"
        label="From first brief to a signed office lease in Cairo"
        caption="A core and shell office then needs another 8 to 14 weeks of fit-out. A finished or furnished office shortens that step."
      />

      <h2 id="do-you-need-an-office">Do I need an office to register a company in Egypt?</h2>

      <p>
        Yes. Whichever way a foreign company sets up, the registration file
        at GAFI includes a lease for its office in Egypt. There are three
        common routes:
      </p>

      <ul>
        <li>
          <strong>An Egyptian company (LLC or joint stock company).</strong>{" "}
          Foreign shareholders can own 100% in most sectors under Investment
          Law 72 of 2017, with a few restricted sectors. The file includes a
          lease for the company's premises.
        </li>
        <li>
          <strong>A branch of your foreign company.</strong> The branch is
          registered with GAFI as a foreign company working in Egypt, and its
          file includes a lease for its headquarters.
        </li>
        <li>
          <strong>A representative office.</strong> It can study the market
          but can't trade, and the parent company must set up a company or
          branch within three years. Its file also includes a lease for the
          office.
        </li>
      </ul>

      <p>
        Documents issued abroad, such as the parent company's register
        extract and board resolutions, must be legalised and officially
        translated into Arabic, so start that early.
      </p>

      <KeyInsight label="Confirm before you file">
        Registration rules change. Treat this section as general guidance
        and confirm the current document list with GAFI's Investor Service
        Center or an Egyptian law firm.
      </KeyInsight>

      <h2 id="admin-or-commercial">Should my company office be administrative or commercial?</h2>

      <p>
        Administrative. In Egypt every unit is licensed for a use, and a
        company's office belongs in an <strong>administrative</strong> unit,
        licensed for office work and corporate use. Commercial units are
        licensed for retail and customer-facing businesses, and medical
        units for clinics. Ask for the unit's licence type before you sign.
      </p>

      <ComparisonPanel
        left={{
          label: "Commercial unit",
          points: [
            "Licensed for retail and customer-facing business",
            "For businesses that serve customers on site",
          ],
        }}
        right={{
          label: "Administrative unit",
          tone: "accent",
          points: [
            "Licensed for office work and corporate use",
            "Accounting firms, consultancies, tech companies, back-office operations",
            "The right choice for a company office",
          ],
        }}
      />

      <p>
        Choosing between building types? Compare{" "}
        <Link href="/admin/business-park">business parks</Link>,{" "}
        <Link href="/admin/business-building">business buildings</Link> and{" "}
        <Link href="/admin/mixed-use">mixed-use projects</Link>.
      </p>

      <h2 id="usd-or-egp">Can I rent an office in Egypt in US dollars?</h2>

      <p>
        Yes. Office rent in Cairo is quoted per m² per month, and
        foreign-currency leases are increasingly common for premium units.
        Landlords in New Cairo and prime Sheikh Zayed buildings often quote
        in <HighlightNumber>US dollars</HighlightNumber>; most other offices
        are quoted in Egyptian pounds.
      </p>

      <ul>
        <li>
          <strong>Dollar rent paid in pounds?</strong> Agree in writing
          which exchange rate applies.
        </li>
        <li>
          <strong>What does an office cost?</strong> See{" "}
          <Link href="/guides/office-rental-prices-cairo-2026">Cairo office rental prices for 2026</Link>{" "}
          by district.
        </li>
        <li>
          <strong>Does the 2025 rent law apply?</strong> No. Law 164 of 2025
          deals with old-rent contracts from before 1996. An office lease
          signed today is set by agreement between landlord and tenant.
        </li>
      </ul>

      <h2 id="lease-terms">What should a foreign company check in an Egyptian office lease?</h2>

      <p>
        Check the terms that decide what the office really costs over the
        lease, not only the monthly rent:
      </p>

      <ul>
        <li>
          <strong>The yearly rent increase.</strong> Escalation clauses are
          near-universal, often tied to inflation with a cap.
        </li>
        <li>
          <strong>Service charges.</strong> They're quoted separately from
          the rent, so compare them across buildings.
        </li>
        <li>
          <strong>The deposit.</strong> Budget for a security deposit on top
          of the rent.
        </li>
        <li>
          <strong>A rent-free fit-out period.</strong> Ask for one to cover
          the fit-out, and ask whether the landlord will contribute to it.
        </li>
        <li>
          <strong>Break and renewal options.</strong> Agree them in the lease
          before you sign.
        </li>
        <li>
          <strong>Long leases.</strong> A lease longer than 9 years must be
          registered with the Real Estate Publicity Department to be
          enforceable.
        </li>
      </ul>

      <p>
        Our guide to{" "}
        <Link href="/guides/how-to-rent-office-cairo">how to rent an office in Cairo</Link>{" "}
        walks through negotiating each of these.
      </p>

      <h2 id="timeline">How long does it take to open an office in Cairo?</h2>

      <p>
        Plan about 4 to 8 weeks to a signed lease, plus 8 to 14 weeks of
        fit-out if the unit is core and shell. Registration runs alongside:
        a straightforward company file can take a few business days at GAFI
        once the documents are ready, while branches and representative
        offices take longer.
      </p>

      <ProgressTimeline>
        <ProgressStep n={1} title="Brief and short list">
          Headcount today and in three years, size in m², districts, budget
          and move-in date. Our{" "}
          <Link href="/guides/office-size-guide">office size guide</Link>{" "}
          shows how to work out the m².
        </ProgressStep>
        <ProgressStep n={2} title="Viewings and negotiation">
          Compare rent, service charges and finishing side by side, then
          negotiate the rent, rent-free period and yearly increase.
        </ProgressStep>
        <ProgressStep n={3} title="Signed lease">
          Usually 4 to 8 weeks after the brief. The lease goes into your
          registration file.
        </ProgressStep>
        <ProgressStep n={4} title="Fit-out and move-in">
          8 to 14 weeks for a core and shell office; a finished or furnished
          office lets you move in much sooner. See{" "}
          <Link href="/guides/office-fit-out-costs-cairo">office fit-out costs in Cairo</Link>.
        </ProgressStep>
      </ProgressTimeline>

      <h2 id="where-to-set-up">Where do companies open offices in Cairo?</h2>

      <p>
        Cairo's offices are concentrated in a few business districts, each
        with its own character:
      </p>

      <ul>
        <li>
          <strong><Link href="/locations/new-cairo">New Cairo</Link></strong>,
          Egypt's most active commercial real estate market, anchored by 90th
          Street in the Fifth Settlement.
        </li>
        <li>
          <strong><Link href="/locations/sheikh-zayed">Sheikh Zayed</Link></strong>,
          West Cairo's most connected commercial district, on the 26th of
          July Corridor with Ring Road access.
        </li>
        <li>
          <strong><Link href="/locations/maadi">Maadi</Link></strong>, the
          preferred address for multinationals, embassies and professional
          services firms.
        </li>
        <li>
          <strong><Link href="/locations/downtown-cairo">Downtown Cairo</Link></strong>,
          home to government ministries, courts and major financial
          institutions.
        </li>
      </ul>

      <p>
        See all six districts, including 6th October and Sheraton, on our{" "}
        <Link href="/locations">locations</Link> page.
      </p>

      <h2 id="how-places-helps">How can PLACES help a foreign company find an office?</h2>

      <p>
        PLACES represents your company, not the landlord. We compare offices
        across buildings, arrange and attend viewings, negotiate the rent,
        rent-free period and yearly increase, and check the lease before you
        sign. The landlord pays our fee once the lease is signed, so your
        company has its own advisor at no cost. Our team replies in English,
        Arabic, Chinese and Turkish.
      </p>

      <p>
        Read how{" "}
        <Link href="/services/tenant-representation">tenant representation</Link>{" "}
        works, or{" "}
        <Link href="/guides/how-to-choose-office-broker-egypt">how to choose an office broker in Egypt</Link>.
      </p>

      <h2 id="faq">Frequently asked questions</h2>

      {FOREIGN_COMPANY_FAQ_EN.map((f) => (
        <div key={f.question}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}

      <h2 id="next-steps">Next steps</h2>

      <ol>
        <li>
          Check{" "}
          <Link href="/guides/office-rental-prices-cairo-2026">2026 rental prices by district</Link>{" "}
          to set your budget.
        </li>
        <li>
          Browse <Link href="/rent">offices for rent in Cairo</Link>.
        </li>
        <li>
          <Link href="/contact">Talk to a PLACES advisor</Link> about your
          company's office in Egypt.
        </li>
      </ol>
    </GuideLayout>
  );
}
