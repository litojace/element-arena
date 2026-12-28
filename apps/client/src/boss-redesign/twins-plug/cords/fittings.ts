// What a cord is fitted with at its two ends, whatever it is made of: the
// ridged rubber cone it leaves the bell through, and a chubby boot to stand on.
import { clamp, lerp, smooth, type Rgb } from "../../kit/color";
import { tones } from "../../kit/solid";
import type { Pre } from "../../twins/shape";
import type { Reach } from "./along";
import { finished, type Lit, type Tone } from "../light";

/** The molded rubber of its cone and boots: darker than its bell. */
export const MOLDED: Record<Pre, Tone> = {
  fz: tones(["#4a1c06", "#7c3409", "#b45512", "#df8026", "#ffb866"]),
  ck: tones(["#0f1850", "#1c2f86", "#2f4fbe", "#5580ea", "#a3c4ff"]),
};
export const moldedAt = (pre: Pre, lit: Lit): Rgb =>
  finished(
    MOLDED[pre],
    { ...lit, light: 0.14 + lit.light * 0.8 },
    { soft: 0.5, hard: 0.5, rim: MOLDED[pre](0.85), back: 0.3 },
  );

/** How far along a cord its cone reaches: an arm's root is deeper in the bell. */
const CONE: Record<Reach, number> = { arm: 40, leg: 27 };
const RIDGE = { every: 6.2, deep: 2.2 };
export const inCone = (run: number, reach: Reach) => run < CONE[reach];
/** The cone's radius: rubber rings, each smaller than the last. */
export function coneAt(run: number, reach: Reach, wide: number, cord: number) {
  const from = CONE[reach] - run,
    ring = Math.abs(((from / RIDGE.every) % 1) - 0.5) * 2;
  return (
    lerp(cord + 1, wide, clamp(from / 26)) - RIDGE.deep * smooth(0.45, 1, ring)
  );
}
