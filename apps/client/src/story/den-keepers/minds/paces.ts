/**
 * How much goes on in the den at once (docs/den-keepers.md, "Low graphics
 * and Reduce motion"): the same lives, lighter or calmer. Data only.
 */
export type Pace =
  | "lively"
  /** Low graphics: two at a time do something, one of them on its way. */
  | "light"
  /** Reduce motion: one at a time, and it fades to it (../lives.ts). */
  | "calm";

export const PACES: Record<
  Pace,
  {
    /** At most this many go somewhere at once. */
    moves: number;
    /** With so many on the move or in the middle of something, a whim waits. */
    acts: number;
    /** It waits till they are done, not only a moment. */
    strict: boolean;
  }
> = {
  lively: { moves: 2, acts: 3, strict: false },
  light: { moves: 1, acts: 2, strict: true },
  calm: { moves: 1, acts: 1, strict: true },
};
