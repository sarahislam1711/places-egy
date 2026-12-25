/** Soft card colours, first used on /tools: rose, sand, stone. */
const TINTS = ["bg-tint-rose", "bg-tint-sand", "bg-tint-stone"] as const;

/**
 * The colour of card `i` in a grid. Pass the desktop column count: in rows of
 * three the colours shift by one per row, so no column is all one colour.
 */
export const tint = (i: number, columns = 3) => TINTS[(i + (columns === 3 ? Math.floor(i / 3) : 0)) % 3];
