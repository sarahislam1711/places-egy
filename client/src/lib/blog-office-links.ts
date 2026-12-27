// "Offices by area and developer" links under every blog post (27 Dec 2026).
// The Arabic posts kept their Google impressions in December while the newer
// Arabic developer and area pages lost theirs, and no post linked to them.
// Shared by the server render (server/seo/blog.ts) and the React page, so keep
// this file free of "@/" imports.
import { DEVELOPER_DISPLAY_NAMES } from "./projects";
import { DEVELOPER_PAGE_SLUGS } from "./developer-inventory";
import { developerNameAr } from "./developers-ar";
import { landingDevelopers, type RelatedLink } from "./landing-related";

type Area = { slug: string; name: string; ar: string; en: RegExp; arabic: RegExp };

const AREAS: Area[] = [
  { slug: "new-cairo", name: "New Cairo", ar: "القاهرة الجديدة", en: /New Cairo|Fifth Settlement|90th? Street/gi, arabic: /القاهرة الجديدة|التجمع الخامس|التسعين/g },
  { slug: "sheikh-zayed", name: "Sheikh Zayed", ar: "الشيخ زايد", en: /Sheikh Zayed/gi, arabic: /الشيخ زايد/g },
  { slug: "maadi", name: "Maadi", ar: "المعادي", en: /Maadi/gi, arabic: /المعادي/g },
  { slug: "downtown-cairo", name: "Downtown Cairo", ar: "وسط البلد", en: /Downtown Cairo/gi, arabic: /وسط البلد/g },
  { slug: "6th-october", name: "6th October", ar: "السادس من أكتوبر", en: /6th (?:of )?October/gi, arabic: /(?:السادس من|6) أكتوبر/g },
];

/** Developers from the post's areas. One more link goes to a developer outside New Cairo, which few posts would reach. */
const FROM_AREAS = 5;
/** Mentions a post needs before an area counts as part of its subject. */
const MIN_MENTIONS = 3;

/** Same number for the same post on the server and in the browser. */
function seedOf(slug: string): number {
  let s = slug;
  try {
    s = decodeURIComponent(slug);
  } catch {
    // not percent-encoded: use as is
  }
  // FNV-1a. (A times-31 hash would depend on the last letter only, with 31 developers in New Cairo.)
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ (c.codePointAt(0) ?? 0), 16777619);
  return h >>> 0;
}

/**
 * The areas (up to three) a post talks about most (New Cairo when it names none),
 * then developers building there, shared evenly between those areas. Each post
 * starts at a different developer, so together the posts reach all of them.
 */
export function blogOfficeLinks(slug: string, html: string, lang: "en" | "ar"): RelatedLink[] {
  const isAr = lang === "ar";
  const base = isAr ? "/ar" : "";
  const text = html.replace(/<[^>]+>/g, " ");
  const named = AREAS.map((area) => ({ area, n: (text.match(isAr ? area.arabic : area.en) ?? []).length }))
    .filter((a) => a.n >= MIN_MENTIONS)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((a) => a.area);
  const areas = named.length ? named : [AREAS[0]];

  const seed = seedOf(slug);
  const queues = areas.map((a) => {
    const devs = landingDevelopers(a.name).map((d) => d.path.slice("/developers/".length));
    const start = devs.length ? seed % devs.length : 0;
    return [...devs.slice(start), ...devs.slice(0, start)];
  });
  const picked = new Set<string>();
  for (let i = 0; picked.size < FROM_AREAS && queues.some((q) => i < q.length); i++) {
    for (const q of queues) if (i < q.length && picked.size < FROM_AREAS) picked.add(q[i]);
  }

  const inNewCairo = new Set(landingDevelopers("New Cairo").map((d) => d.path.slice("/developers/".length)));
  const others = Array.from(DEVELOPER_PAGE_SLUGS).filter((d) => !inNewCairo.has(d) && !picked.has(d));
  if (others.length) picked.add(others[seed % others.length]);

  return [
    ...areas.map((a) => ({ path: `${base}/locations/${a.slug}`, label: isAr ? `دليل مكاتب ${a.ar}` : `${a.name} office guide` })),
    ...Array.from(picked).map((d) => {
      const name = DEVELOPER_DISPLAY_NAMES[d] ?? d;
      return { path: `${base}/developers/${d}`, label: isAr ? `مشروعات ${developerNameAr(d, name)}` : `${name} projects` };
    }),
  ];
}

export const BLOG_OFFICE_LINKS_HEADING = { en: "Offices by area and developer", ar: "مكاتب حسب المنطقة والمطور" } as const;
