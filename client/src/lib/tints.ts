/**
 * Card backgrounds. 27 Dec (user): the rose, sand and stone card colours stay
 * on the tools pages only (`toolTint`); every other page uses the soft beige
 * `surface` panel, so the rest of the site stays beige, black and red.
 */
const TINTS = ["bg-tint-rose", "bg-tint-sand", "bg-tint-stone"] as const;

/**
 * Tools pages only: the colour of card `i` in a grid. Pass the desktop column
 * count: in rows of three the colours shift by one per row, so no column is
 * all one colour.
 */
export const toolTint = (i: number, columns = 3) => TINTS[(i + (columns === 3 ? Math.floor(i / 3) : 0)) % 3];

/** Every other page: always the soft beige panel (arguments kept for the call sites). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const tint = (_i?: number, _columns = 3) => "bg-surface";
