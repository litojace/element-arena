/** Inside a shot: two things that touch, and the one that was behind the other
 *  is before it in the next picture. */
export interface Over {
  behind: string;
  before: string;
  /** How much of the smaller one the two share, 0 to 1. */
  share: number;
}
export interface Swap {
  /** The first frame that has it so. */
  frame: number;
  /** Who comes before whom. */
  comes: string;
  past: string;
  share: number;
}
/** Sharing less than this, the two only brush each other. */
const TOUCH = 0.004;

export const swapsIn = (frames: readonly (readonly Over[])[]): Swap[] =>
  frames.slice(1).flatMap((now, i) =>
    now.flatMap(({ behind, before, share }) => {
      // (Two parts of one thing, a fire and its glow, may lie on either side of
      // somebody all along: then nothing changes.)
      const had = (it: Over) =>
        it.behind === behind && it.before === before && it.share > TOUCH;
      if (frames[i].some(had)) return [];
      const was = frames[i].find(
          (it) => it.behind === before && it.before === behind,
        ),
        least = Math.min(share, was?.share ?? 0);
      return least > TOUCH
        ? [{ frame: i + 1, comes: before, past: behind, share: least }]
        : [];
    }),
  );
