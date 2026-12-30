/** Fire goes up, whatever the tail that bears it does. For check-flames.mts. */

export interface FlameSeen {
  frame: number;
  /** From its root to its tip in the picture, in degrees from straight up,
   *  clockwise. */
  leans: number;
  /** In pixels of the film. */
  tall: number;
  /** How fast its bearer goes to the picture's right, in heights a second. */
  goes: number;
}
/** So far from straight up, in degrees, and in a fast run or flight, which it
 *  then streams back from. */
export const LEANS = { most: 40, fast: 70 } as const;
/** This fast is fast, in heights a second. */
const FAST = 0.7;
/** Within the turn it is told in. */
const turned = (degrees: number) =>
  ((((degrees + 180) % 360) + 360) % 360) - 180;

export function burnsWrong({ leans, goes }: FlameSeen) {
  const by = turned(leans),
    fast = Math.abs(goes) > FAST;
  if (!(Math.abs(by) <= (fast ? LEANS.fast : LEANS.most))) return true;
  // Past the small lean that is its own flicker it never points ahead.
  return fast && Math.abs(by) > 20 && Math.sign(by) === Math.sign(goes);
}
