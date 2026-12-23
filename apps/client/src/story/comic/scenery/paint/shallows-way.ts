/**
 * The way up to Tidelotl's idol out of the evening's water (chapter 2,
 * before panel 10 and in it): its base, the landing before it, and the light
 * of things that stand there with the sun behind them.
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import { relight, rimLight } from "./shallows-light";
import { standIn } from "./shallows-mirror";
import { SHALLOWS } from "./shallows-palette";
import { depthOf, type Stair } from "./shallows-paving";

const { h: H } = FRAME;
const HY = H * HORIZON;

/** The idol's base, five steps up out of the water. */
export const PLINTH: Stair = {
  x: 44,
  z: depthOf(HY + 172),
  half: 144,
  n: 5,
  rise: 12.2,
  run: 17,
  seed: 660,
  wet: 0.7,
  sky: SHALLOWS.duskSun,
  light: { tread: 0.3, riser: -0.06 },
  edge: [SHALLOWS.duskSun, 0.8],
};
/** The landing the cast stands on: the first stone, wet. */
export const LANDING = {
  x0: -700,
  x1: 700,
  near: depthOf(H - 66),
  far: depthOf(HY + 208),
  h: 0,
  seed: 668,
  light: 0.12,
  wet: 0.9,
  sky: SHALLOWS.duskSun,
};

/**
 * What stands in the water with the sun behind it, lit along one side.
 * `top` is the light at its top: the sky's glow, or the shade of its foot
 * for what turns a broad face to us, away from the sun.
 */
export function againstSun(
  c: Ctx,
  foot: (x: number) => number,
  rim: number,
  paint: (c: Ctx) => void,
  top = SHALLOWS.backLight,
) {
  standIn(c, foot, 0.42, (s) => {
    paint(s);
    relight(s, HY - 260, HY + 180, top, SHALLOWS.backShade);
    rimLight(s, { dx: rim, dy: 1.5, col: SHALLOWS.duskSun, a: 0.7 });
  });
}
