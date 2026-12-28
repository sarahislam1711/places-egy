// Named authors and reviewers for blog posts. Authors (28 Dec, the user's
// choice): six people from the team section of /why-places, each matched to
// the posts closest to their role. The co-founders review every post.
// To change who writes what, edit BY_POST (one post) or BY_TOPIC (the rest).
// Bios say only what the team page says (name, title, PLACES): no invented
// years or deals. Keep free of "@/" imports: the server renders bylines from
// this file too.

import { TOPICS, type TopicId } from "./blog-topics";

export type BlogAuthorId =
  | "ahmed-eslam"
  | "mohamed-safwat"
  | "omar-gamal"
  | "dalia-ramadan"
  | "abdallah-sleem"
  | "abdelrhman-younis"
  | "mohamed-khaled"
  | "ahmed-khaled";

export interface BlogAuthor {
  id: BlogAuthorId;
  /** Latin script in both languages, as on the team page. */
  name: string;
  title: { en: string; ar: string };
  bio: { en: string; ar: string };
  /** 240×240 portrait crop. */
  image: string;
  /** The name in Arabic script, for Arabic searches and AI answers (schema alternateName only). */
  nameAr: string;
  /** Own LinkedIn profile, clean address without share tags. Only links the user sent. */
  linkedin?: string;
  /** Subjects the person writes about or reviews (schema knowsAbout). */
  knowsAbout: string[];
}

export const BLOG_AUTHORS: Record<BlogAuthorId, BlogAuthor> = {
  "ahmed-eslam": {
    id: "ahmed-eslam",
    name: "Ahmed Eslam",
    title: { en: "Co-Founder, PLACES", ar: "شريك مؤسس، PLACES" },
    bio: {
      en: "Ahmed Eslam is a co-founder of PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Ahmed Eslam شريك مؤسس في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/ahmed-eslam.jpg",
    nameAr: "أحمد إسلام",
    linkedin: "https://www.linkedin.com/in/ahmed-eslam-a868412aa",
    knowsAbout: ["Office leasing in Cairo", "Tenant representation", "Office lease negotiation", "Office relocation", "Core and shell offices", "Office fit-out and handover"],
  },
  "mohamed-safwat": {
    id: "mohamed-safwat",
    name: "Mohamed Safwat",
    title: { en: "Co-Founder, PLACES", ar: "شريك مؤسس، PLACES" },
    bio: {
      en: "Mohamed Safwat is a co-founder of PLACES, the office real estate brokerage in Cairo that helps companies rent, buy and invest in offices across the city's business districts.",
      ar: "Mohamed Safwat شريك مؤسس في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على استئجار المكاتب وشرائها والاستثمار فيها في مناطق الأعمال بالمدينة.",
    },
    image: "/images/team/mohamed-safwat.jpg",
    nameAr: "محمد صفوت",
    linkedin: "https://www.linkedin.com/in/mohamed-safwat-am",
    knowsAbout: ["Office real estate in New Cairo", "Business parks in Egypt", "Mixed-use office buildings", "Buying offices in Cairo", "Office real estate investment", "Office locations in Cairo"],
  },
  "omar-gamal": {
    id: "omar-gamal",
    name: "Omar Gamal",
    title: { en: "Senior Corporate Consultant, PLACES", ar: "مستشار أول لقطاع الشركات، PLACES" },
    bio: {
      en: "Omar Gamal is a Senior Corporate Consultant at PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Omar Gamal، مستشار أول لقطاع الشركات في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/omar-gamal.jpg",
    nameAr: "عمر جمال",
    knowsAbout: ["Choosing a company headquarters in Cairo", "Office relocation", "Large office spaces", "Office occupancy costs"],
  },
  "dalia-ramadan": {
    id: "dalia-ramadan",
    name: "Dalia Ramadan",
    title: { en: "Real Estate & Corporate Leasing Consultant, PLACES", ar: "مستشارة عقارية وإيجارات الشركات، PLACES" },
    bio: {
      en: "Dalia Ramadan is a Real Estate & Corporate Leasing Consultant at PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Dalia Ramadan، مستشارة عقارية وإيجارات الشركات في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/dalia-ramadan.jpg",
    nameAr: "داليا رمضان",
    knowsAbout: ["Office lease agreements", "Office lease negotiation", "Office service charges", "Lease renewal"],
  },
  "abdallah-sleem": {
    id: "abdallah-sleem",
    name: "Abdallah Sleem",
    title: { en: "Senior Corporate Consultant, PLACES", ar: "مستشار أول لقطاع الشركات، PLACES" },
    bio: {
      en: "Abdallah Sleem is a Senior Corporate Consultant at PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Abdallah Sleem، مستشار أول لقطاع الشركات في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/abdallah-sleem.jpg",
    nameAr: "عبد الله سليم",
    knowsAbout: ["Core and shell offices", "Office fit-out and handover", "Office finishing types", "Grade A offices"],
  },
  "abdelrhman-younis": {
    id: "abdelrhman-younis",
    name: "Abdelrhman Younis",
    title: { en: "Senior Corporate Consultant, PLACES", ar: "مستشار أول لقطاع الشركات، PLACES" },
    bio: {
      en: "Abdelrhman Younis is a Senior Corporate Consultant at PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Abdelrhman Younis، مستشار أول لقطاع الشركات في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/abdelrhman-younis.jpg",
    nameAr: "عبد الرحمن يونس",
    knowsAbout: ["Business parks in Egypt", "Mixed-use office buildings", "Serviced offices", "Office building types"],
  },
  "mohamed-khaled": {
    id: "mohamed-khaled",
    name: "Mohamed Khaled",
    title: { en: "Real Estate Advisor, PLACES", ar: "مستشار عقاري، PLACES" },
    bio: {
      en: "Mohamed Khaled is a Real Estate Advisor at PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Mohamed Khaled، مستشار عقاري في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/mohamed-khaled.jpg",
    nameAr: "محمد خالد",
    knowsAbout: ["Office real estate in New Cairo", "North and South 90 Street offices", "Office locations in Cairo"],
  },
  "ahmed-khaled": {
    id: "ahmed-khaled",
    name: "Ahmed Khaled",
    title: { en: "Senior Sales Consultant, PLACES", ar: "مستشار مبيعات أول، PLACES" },
    bio: {
      en: "Ahmed Khaled is a Senior Sales Consultant at PLACES, the office real estate brokerage in Cairo that helps companies find, negotiate and move into the right office.",
      ar: "Ahmed Khaled، مستشار مبيعات أول في PLACES، الوسيط العقاري المتخصص في المكاتب الإدارية في القاهرة، الذي يساعد الشركات على اختيار المكتب المناسب والتفاوض عليه والانتقال إليه.",
    },
    image: "/images/team/ahmed-khaled.jpg",
    nameAr: "أحمد خالد",
    knowsAbout: ["Buying offices in Cairo", "Office real estate investment", "Offices for sale in New Cairo"],
  },
};

/** The co-founders review every post, in this order. */
export const BLOG_REVIEWERS: BlogAuthor[] = [BLOG_AUTHORS["ahmed-eslam"], BLOG_AUTHORS["mohamed-safwat"]];

/** Who writes each topic; posts with no topic go to DEFAULT_AUTHOR. */
const BY_TOPIC: Record<TopicId, BlogAuthorId> = {
  leasing: "dalia-ramadan",
  fitout: "abdallah-sleem",
  types: "abdelrhman-younis",
  areas: "mohamed-khaled",
};
const DEFAULT_AUTHOR: BlogAuthorId = "omar-gamal";

/** Posts whose author differs from their topic's, by slug. English and Arabic versions share an author. */
const BY_POST: Record<string, BlogAuthorId> = {
  // Finding, sizing and moving a headquarters
  "large-office-space-egypt": "omar-gamal",
  "مساحات-مكاتب-كبيرة": "omar-gamal",
  "serviced-offices-large-companies-egypt": "omar-gamal",
  "المكاتب-المجهزة-بالكامل-للشركات-الكب": "omar-gamal",
  "when-to-start-looking-for-office-space": "omar-gamal",
  "وقت-نقل-مقر-الشركة": "omar-gamal",
  "office-relocation-cost-egypt": "omar-gamal",
  "تكلفة-نقل-مقر-الشركة": "omar-gamal",
  "offices-for-rent-new-cairo": "omar-gamal",
  "مكاتب-إدارية-للإيجار-القاهرة-الجديدة": "omar-gamal",
  "تشغيل-المباني-الإدارية": "omar-gamal",
  "تكلفة-استئجار-مقر-إداري": "omar-gamal",
  "مساحة-مكتب-إداري": "omar-gamal",
  "اختيار-مقر-الشركة-القاهرة": "omar-gamal",
  "تكلفة-المكتب-الحقيقية": "omar-gamal",
  // Buying and investing
  "office-investment-yield-new-cairo": "ahmed-khaled",
  "offices-for-sale-new-cairo": "ahmed-khaled",
  "مكاتب-للبيع-التجمع-الخامس": "ahmed-khaled",
  "اخطاء-شراء-مكتب-التجمع-الخامس": "ahmed-khaled",
  "شراء-ام-ايجار-مكتب": "ahmed-khaled",
  // Arabic heading matches no topic rule
  "انواع-المكاتب-الادارية-مصر": "abdelrhman-younis",
};

const decodeSlug = (slug: string) => {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
};

/** Author for a post: its own entry first, then its topic (English by slug, Arabic by heading). */
export function blogAuthorFor(slug: string, heading: string, lang: "en" | "ar"): BlogAuthor {
  const own = BY_POST[decodeSlug(slug)];
  if (own) return BLOG_AUTHORS[own];
  const text = lang === "ar" ? heading : slug;
  const topic = TOPICS.find((t) => (lang === "ar" ? t.arRule : t.enRule).test(text));
  return BLOG_AUTHORS[topic ? BY_TOPIC[topic.id] : DEFAULT_AUTHOR];
}

/** schema.org Person for Article/BlogPosting `author` and WebPage `reviewedBy`. */
export function blogAuthorSchema(a: BlogAuthor, lang: "en" | "ar", site = "https://places-egy.com") {
  return {
    "@type": "Person",
    "@id": `${site}/why-places#${a.id}`,
    name: a.name,
    alternateName: a.nameAr,
    jobTitle: a.title.en.replace(/, PLACES$/, ""),
    description: a.bio[lang],
    image: `${site}${a.image}`,
    url: `${site}${lang === "ar" ? "/ar" : ""}/why-places#team`,
    ...(a.linkedin && { sameAs: [a.linkedin] }),
    knowsAbout: a.knowsAbout,
    worksFor: { "@type": "Organization", "@id": `${site}/#organization`, name: "PLACES" },
  };
}

/** schema.org WebPage for `mainEntityOfPage`: reviewedBy belongs to the page, not the article. */
export function blogReviewedPageSchema(url: string, lang: "en" | "ar", site = "https://places-egy.com") {
  return { "@type": "WebPage", "@id": url, reviewedBy: BLOG_REVIEWERS.map((r) => blogAuthorSchema(r, lang, site)) };
}
