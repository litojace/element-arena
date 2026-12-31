/** What a check of episode 1 finds and was let stand: each looked at picture by
 *  picture. In the film's seconds. */
export interface LetStand {
  name: string;
  from: number;
  to: number;
  why: string;
}
/** Half a frame: seconds are told to the hundredth. */
const SAME = 1 / 60;

/** Why that is let stand from then to then, if it is. */
export const whyIn =
  (list: readonly LetStand[]) =>
  (name: string, { from, to }: { from: number; to: number }) =>
    list.find(
      (it) => it.name === name && from >= it.from - SAME && to <= it.to + SAME,
    )?.why;
