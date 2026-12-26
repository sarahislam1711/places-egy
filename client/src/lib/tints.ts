/**
 * The background of card `i` in a grid. 26 Dec (user): the rose, sand and
 * stone card colours are gone; every card is the soft beige `surface` panel,
 * so the site stays beige, black and red. The arguments are kept so the call
 * sites need no change.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const tint = (_i?: number, _columns = 3) => "bg-surface";
