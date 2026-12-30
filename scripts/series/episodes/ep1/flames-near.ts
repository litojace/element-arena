/** Where a flame comes near its own body in episode 1, and is meant to: in the
 *  film's seconds. Each was looked at frame by frame. check-film-tails.mts tells
 *  them apart. */
import type { CharacterId } from "@arena/shared";

export interface FlameNear {
  who: CharacterId;
  from: number;
  to: number;
  /** Nearer than a flame should be by so much at most, in art units. */
  most: number;
  why: string;
}
const FLAMES_NEAR: readonly FlameNear[] = [
  {
    ...{ who: "pyranda", from: 18.2, to: 18.4, most: 27.5 },
    why: "he pulls his tail in behind his back before he ducks",
  },
  {
    ...{ who: "pyranda", from: 34.4, to: 37.1, most: 12.5 },
    why: "whole beside his head, and out of the picture as he steps off",
  },
  {
    ...{ who: "pyranda", from: 127.1, to: 130.5, most: 36 },
    why: "off the number behind him; held out as a lamp once it gets dark",
  },
];
/** Over so little it is still whole and clear of him, wherever he is. */
const STILL_CLEAR = 3.6;

/** Why that is no fault, or nothing where it is one. */
export function flameNear(
  who: string,
  { from, to }: { from: number; to: number },
  near: number,
): string | undefined {
  if (near <= STILL_CLEAR) return "whole, and clear of it";
  return FLAMES_NEAR.find(
    (it) => it.who === who && from >= it.from && to <= it.to && near <= it.most,
  )?.why;
}
