/** The two directions shown to the owner. One is kept; this file goes. */
export interface BalloonLook {
  /** Squareness of a body: 2 is an ellipse, 4 nearly a rounded box. */
  n: number;
  /** Width to height a balloon likes best. */
  ideal: number;
  /** Clear px round the words, sideways and up and down (at 12 px words). */
  padX: number;
  padY: number;
  /** The ink line's width, px at 12 px words. */
  line: number;
  /** How far a second, shifted pass of ink thickens its lower right. */
  brush: number;
  stray: number;
  tailHalf: number;
  /** One speaker's two balloons: overlapping, or apart on a neck. */
  join: "merge" | "neck";
  /** When a speaker's name is lettered. */
  names: "first" | "always";
  /** A name's room over the rim, and the words' extra room under it, px. */
  nameOver: number;
  nameUnder: number;
}
export const LOOKS: Record<"a" | "b", BalloonLook> = {
  a: { n: 2.35, ideal: 1.95, padX: 7, padY: 5, line: 1.5, brush: 0.35, stray: 0.5, tailHalf: 4.2, join: "merge", names: "first", nameOver: 14, nameUnder: 0 },
  b: { n: 3.7, ideal: 2.5, padX: 8, padY: 5.5, line: 1.35, brush: 1.1, stray: 0.35, tailHalf: 4.6, join: "neck", names: "always", nameOver: 7.5, nameUnder: 3 },
};
