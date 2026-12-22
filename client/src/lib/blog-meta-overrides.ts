// Search titles and descriptions for blog posts, set here instead of in
// WordPress (Rank Math) when a post's search snippet needs fixing before the
// team can edit it. Wins over Rank Math on the page and in the server HTML.
// Keyed by the post's WordPress slug. Titles: no colons, 60 characters or
// fewer with " | PLACES". Descriptions: 140 to 155 characters.
// Keep free of "@/" imports: the server imports this file directly.

export const BLOG_META_OVERRIDES: Record<string, { title?: string; description?: string }> = {
  // 22 Dec: 1,254 impressions, 0 clicks in 28 days. Searches: "core and shell",
  // "core and shell meaning", "shell and core office".
  "core-and-shell-offices": {
    title: "Core and Shell Meaning — Shell and Core Offices | PLACES",
    description:
      "Core and shell means the building is finished but your unit is bare: what the developer hands over, what you fit out, and what to check before you sign.",
  },
};
