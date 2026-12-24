import { z } from "zod";

/**
 * The Wardrobe's NEW marks as the server and the client exchange them
 * (docs/wardrobe-new-marks.md): lists of item ids. The database decides
 * which of a player's items are new; an id this build doesn't know is
 * allowed through (the catalogue grows after a build ships).
 */

/** Items one request may say were looked at (the database's limit too). */
export const WARDROBE_SEEN_MAX = 200;

const itemId = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,79}$/);

/** The player's items not looked at yet: both routes answer with it. */
export const wardrobeNewSchema = z.array(z.string());

/** POST /api/wardrobe/seen: the items just looked at. */
export const wardrobeSeenSchema = z.strictObject({
  items: z.array(itemId).min(1).max(WARDROBE_SEEN_MAX),
});
