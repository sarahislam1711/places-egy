// Named authors for blog posts (23 Dec): the PLACES co-founders, with the names
// and titles from the team section of /why-places. Each post gets one by topic
// (blog-topics.ts). To change who writes what, edit BY_TOPIC. Bios say only
// what the team page says (name, title, PLACES): no invented years or deals.
// Keep free of "@/" imports: the server renders bylines from this file too.

import { TOPICS, type TopicId } from "./blog-topics";

export type BlogAuthorId = "ahmed-eslam" | "mohamed-safwat";

export interface BlogAuthor {
  id: BlogAuthorId;
  /** Latin script in both languages, as on the team page. */
  name: string;
  title: { en: string; ar: string };
  bio: { en: string; ar: string };
  /** 240×240 portrait crop. */
  image: string;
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
  },
};

/** Who writes each topic; posts with no topic go to DEFAULT_AUTHOR. */
const BY_TOPIC: Record<TopicId, BlogAuthorId> = {
  leasing: "ahmed-eslam",
  fitout: "ahmed-eslam",
  types: "mohamed-safwat",
  areas: "mohamed-safwat",
};
const DEFAULT_AUTHOR: BlogAuthorId = "ahmed-eslam";

/** Author for a post: English posts are matched by slug, Arabic by heading (as topics are). */
export function blogAuthorFor(slug: string, heading: string, lang: "en" | "ar"): BlogAuthor {
  const text = lang === "ar" ? heading : slug;
  const topic = TOPICS.find((t) => (lang === "ar" ? t.arRule : t.enRule).test(text));
  return BLOG_AUTHORS[topic ? BY_TOPIC[topic.id] : DEFAULT_AUTHOR];
}

/** schema.org Person for Article/BlogPosting `author`. */
export function blogAuthorSchema(a: BlogAuthor, lang: "en" | "ar", site = "https://places-egy.com") {
  return {
    "@type": "Person",
    "@id": `${site}/why-places#${a.id}`,
    name: a.name,
    jobTitle: a.title.en.replace(/, PLACES$/, ""),
    description: a.bio[lang],
    image: `${site}${a.image}`,
    url: `${site}${lang === "ar" ? "/ar" : ""}/why-places#team`,
    worksFor: { "@type": "Organization", "@id": `${site}/#organization`, name: "PLACES" },
  };
}
