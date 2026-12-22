/**
 * The sunglasses somebody wears in a comic (cast/sunglasses.ts): each pair's
 * picture from the front and from the side, painted by
 * scenery/paint/worn-glasses.ts to these boxes. Its units are those the
 * champions' art is drawn in, a pair `PAIR_WIDTH` of them wide.
 */

/** The pairs, and which of the stall's frames each is (paint/sunglasses.ts). */
export const WORN_PAIRS = { gold: 0, coral: 1, lilac: 2, mint: 4 } as const;
export type WornPair = keyof typeof WORN_PAIRS;
export const wornPairs = Object.keys(WORN_PAIRS) as WornPair[];

/** Which way its wearer looks: at us, or to the left (turned over: right). */
export type GlassesView = "front" | "side";
export const glassesViews: readonly GlassesView[] = ["front", "side"];

/** Across both lenses, rims and all: what is fitted to a pair of eyes. */
export const PAIR_WIDTH = 86;
/**
 * Each picture's box, and where in it the middle of the eyes lies: between
 * the lenses, or of the one lens seen from the side.
 */
export const GLASSES_BOX = {
  front: { w: 104, h: 52, eyes: { x: 52, y: 26 } },
  side: { w: 78, h: 52, eyes: { x: 22, y: 26 } },
} as const satisfies Record<
  GlassesView,
  { w: number; h: number; eyes: { x: number; y: number } }
>;

/** scenery/painted/<this>.webp */
export const glassesPicture = (pair: WornPair, view: GlassesView) =>
  `worn-glasses-${pair}-${view}`;
