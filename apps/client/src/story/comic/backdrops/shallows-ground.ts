/**
 * Where feet go in Pearlwater Shallows (CLAUDE.md, "Comics: feet on one
 * line, nobody inside a thing"): each ground read once, and the row the cast
 * stands on in it, so every page of chapter 2 takes it from here.
 *
 * Heights are percent of the panel, up from its bottom edge; they are the
 * same at every screen size, and the camera carries figures and ground
 * alike. Only the way across changes with the panel's shape.
 *
 * The eye line is at 44 in every place (HORIZON in scenery/vale-frame.ts).
 * What there is to stand on, and the feet of the things on it. Every front
 * edge is open: ropes and rails run along the far side.
 *
 * - `dock` (shallows-wide, -low-tide, -flooded, -bakery, -stowaways,
 *   -dock-end, -evening): planks from 9.7 (their front edge) to 26 (the
 *   posts); the coil of rope 20, the huts behind 26. On the dock's end the
 *   planks stop at x 59; past them is the sand, lower by the dock's height.
 *   The post at that front corner is nearer to us than the planks: nobody's
 *   feet go past x 55 there.
 * - `wreck`: sand from 7 (the water's edge) to 30; the anchor's foot 25,
 *   the post's 25.
 * - `marsh` (also -seedlings): mud from 0 to 35; the front pots' feet 13.3
 *   and 14.4, the back pots' 23, the reeds' 25 and up.
 * - `pool`: ice from 3 to 34; the boulder's foot 13.5, its flat top 26.
 * - `road`, `throne`: paving from 7.5 (the wall's edge) to 20; water after.
 * - `court`: paving from 0 to 33; the sand heaps' feet 17, at the sides.
 * - `island`: sand from 5 to 24 in the middle, 9 to 19 at x 24 and 80.
 * - `landing` (the Idol Steps): paving from 10 to 35, the idol's lowest
 *   step 22; its left edge runs up to the right, so stand low near it.
 * - `idolTop`: stone from 0 to 20 at its sides, 24 in the middle.
 */
const EYE_LINE = 44;

/** The front row in each place: whoever stands side by side stands here. */
export const ROW = {
  dock: 15,
  wreck: 15,
  marsh: 13,
  road: 11,
  throne: 10,
  court: 14,
  island: 16,
  landing: 14,
  idolTop: 13,
} as const;

/** How tall one who is `height` on the row at `row` is, further back at
 *  `bottom`: as far under the eye line, so much smaller. */
export const fartherBack = (height: number, row: number, bottom: number) =>
  (height * (EYE_LINE - bottom)) / (EYE_LINE - row);

/** The planks stand this much nearer the eye than the sand under them, so
 *  one down on the sand is drawn this much smaller than up here. */
const SAND_UNDER_DOCK = 0.81;
/** The same, for one down on the sand past the dock's end. */
export const onSandPastDock = (height: number, bottom: number) =>
  SAND_UNDER_DOCK * fartherBack(height, ROW.dock, bottom);
