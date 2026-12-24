import { z } from "zod";

/**
 * The Wardrobe's NEW marks as the server and the client exchange them
 * (docs/new-marks.md): lists of item ids. The database decides
 * which of a player's items are new; an id this build doesn't know is
 * allowed through (the catalogue grows after a build ships).
 */

/** Items one request may say were looked at (the database's limit too). */
export const ITEMS_SEEN_MAX = 200;

const itemId = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,79}$/);

/** The player's items not looked at yet: both routes answer with it. */
export const newItemsSchema = z.array(z.string());

/** POST /api/new-items/seen: the items just looked at. */
export const itemsSeenSchema = z.strictObject({
  items: z.array(itemId).min(1).max(ITEMS_SEEN_MAX),
});
