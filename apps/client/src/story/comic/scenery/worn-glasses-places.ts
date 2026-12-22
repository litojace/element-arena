/**
 * The sunglasses somebody wears in a comic (cast/sunglasses.ts): each pair's
 * picture from the front, the side and behind, painted by
 * scenery/paint/worn-glasses.ts to these boxes. Its units are those the
 * champions' art is drawn in, a pair `PAIR_WIDTH` of them wide.
 */

/** The pairs, and which of the stall's frames each is (paint/sunglasses.ts). */
export const WORN_PAIRS = { gold: 0, coral: 1, lilac: 2, mint: 4 } as const;
export type WornPair = keyof typeof WORN_PAIRS;
export const wornPairs = Object.keys(WORN_PAIRS) as WornPair[];

/**
 * Which way its wearer looks: at us, to the left (turned over: right), or
 * away, where one arm's end shows at the head's right edge (turned over: left).
 */
export type GlassesView = "front" | "side" | "back";
export const glassesViews: readonly GlassesView[] = ["front", "side", "back"];

/** Across both lenses, rims and all: what is fitted to a pair of eyes. */
export const PAIR_WIDTH = 86;
/**
 * Each picture's box, and what in it is laid on the wearer: the middle of
 * the eyes, between the lenses or of the one lens seen from the side; from
 * behind, the head's edge at the eyes' height.
 */
export const GLASSES_BOX = {
  front: { w: 104, h: 52, on: { x: 52, y: 26 } },
  side: { w: 78, h: 52, on: { x: 22, y: 26 } },
  back: { w: 28, h: 36, on: { x: 22, y: 10 } },
} as const satisfies Record<
  GlassesView,
  { w: number; h: number; on: { x: number; y: number } }
>;

/** scenery/painted/<this>.webp */
export const glassesPicture = (pair: WornPair, view: GlassesView) =>
  `worn-glasses-${pair}-${view}`;
