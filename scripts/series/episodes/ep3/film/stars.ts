/** Whose eyes have no stars, picture by picture, and where nobody meant that. */
import type { CharacterId } from "@arena/shared";

export interface MayBeStarless {
  shot: string;
  who: CharacterId;
  why: string;
}
export interface Eyes {
  shot: string;
  /** Who has no stars, for every picture of the shot. */
  starless: readonly (readonly CharacterId[])[];
}
export interface Dark {
  shot: string;
  who: CharacterId;
  /** Its first and its last picture without them. */
  from: number;
  to: number;
  /** Why it may be, if it may. */
  why?: string;
}
export const darkEyes = (
  shots: readonly Eyes[],
  allowed: readonly MayBeStarless[],
): Dark[] =>
  shots.flatMap(({ shot, starless }) =>
    [...new Set(starless.flat())].flatMap((who) => {
      const why = allowed.find((it) => it.shot === shot && it.who === who)?.why,
        runs: Dark[] = [];
      starless.forEach((ids, i) => {
        if (!ids.includes(who)) return;
        const last = runs.at(-1);
        if (last?.to === i - 1) last.to = i;
        else runs.push({ shot, who, from: i, to: i, why });
      });
      return runs;
    }),
  );
