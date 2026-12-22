// Search titles and descriptions for blog posts, set here instead of in
// WordPress (Rank Math) when a post's search snippet needs fixing before the
// team can edit it. Wins over Rank Math on the page and in the server HTML.
// Keyed by the post's WordPress slug. Titles: no colons, 60 characters or
// fewer with " | PLACES". Descriptions: 140 to 155 characters. heading
// replaces the post's H1 when the WordPress title itself is wrong.
// Keep free of "@/" imports: the server imports this file directly.

export const BLOG_META_OVERRIDES: Record<string, { title?: string; description?: string; heading?: string }> = {
  // core-and-shell-offices: override removed 23 Dec. The rewritten post's
  // title and description now live in WordPress (Yoast), see seo-plans/19.
  // 22 Dec: Arabic New Cairo RENT guide whose title said «قبل الشراء» (before
  // buying), with a 29-character description. Same text is in the team's
  // WordPress list (seo-plans/13, post 38). Slug is WordPress's encoded form.
  "%d9%85%d9%83%d8%a7%d8%aa%d8%a8-%d8%a5%d8%af%d8%a7%d8%b1%d9%8a%d8%a9-%d9%84%d9%84%d8%a5%d9%8a%d8%ac%d8%a7%d8%b1-%d8%a7%d9%84%d9%82%d8%a7%d9%87%d8%b1%d8%a9-%d8%a7%d9%84%d8%ac%d8%af%d9%8a%d8%af%d8%a9": {
    heading: "مكاتب إدارية للإيجار في القاهرة الجديدة، ما تراجعه قبل التعاقد",
    title: "ما الذي تراجعه قبل استئجار مكتب في التجمع الخامس | PLACES",
    description:
      "دليل عملي لاستئجار مكتب إداري في القاهرة الجديدة والتجمع الخامس، يشرح المناطق والأسعار وبنود العقد وما يجب مراجعته قبل توقيع عقد الإيجار مع المالك.",
  },
};
