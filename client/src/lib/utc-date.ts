/**
 * WordPress gives post times in UTC but without saying so ("2026-12-25T11:27:42").
 * Search engines then guess the timezone, so structured data adds the "Z".
 */
export const utcDate = (d: string) => (/T[\d:.]+$/.test(d) ? `${d}Z` : d);
