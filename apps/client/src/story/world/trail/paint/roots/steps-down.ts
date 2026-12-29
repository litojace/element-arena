/**
 * The finale's road where it goes down into the hole and out of its tunnel:
 * feet have made low steps in it, each a little under the one before, the
 * earth pale at its lip and dark in its drop.
 */
import {
  clamp01,
  css,
  fbm,
  mix,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { roadYAt } from "../../trail-layout";
import { TRAIL_H, type TrailFrame } from "../trail-frame";
import { roadHalf } from "../trail-placement";

/** Where, across: closest where it is steepest. */
const STEPS = [1262, 1292, 1322, 1354, 1390, 1434, 1640, 1686, 1732, 1780];

export function stepsDown(c: Ctx, frame: TrailFrame) {
  STEPS.forEach((x, i) => step(c, frame, x, i));
}

function step(c: Ctx, frame: TrailFrame, at: number, i: number) {
  const y = roadYAt(frame.layout.bends, at / TRAIL_H) * TRAIL_H;
  const half = roadHalf(y) * 0.95;
  // From the road's far side to its near one, bowed out toward the drop.
  for (let n = 0; n < half * 2; n += 1) {
    const t = n / half - 1;
    const x = at + (1 - t * t) * 9 + t * 5 + (fbm(n / 9, i, 2001, 3) - 0.5) * 9;
    const a =
      clamp01((1 - Math.abs(t)) * 4) * (0.75 + fbm(n / 5, i, 2003) * 0.4);
    const py = y + t * half;
    for (const [from, wide, col, k] of [
      [-9, 9, ROOTS.barkLit, 0.3],
      [0, 3, ROOTS.earthDeep, 0.85],
      [3, 9, mix(ROOTS.earthDeep, ROOTS.earth, 0.3), 0.42],
    ] as const) {
      const fade = c.createLinearGradient(x + from, 0, x + from + wide, 0);
      fade.addColorStop(from < 0 ? 0 : 1, css(col, from === 0 ? k * a : 0));
      fade.addColorStop(from < 0 ? 1 : 0, css(col, k * a));
      c.fillStyle = fade;
      c.fillRect(x + from, py, wide, 1.3);
    }
  }
}
