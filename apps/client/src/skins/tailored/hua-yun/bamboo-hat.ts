import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { drape } from "../drape";
import { fading } from "../folds";
import type { Kit } from "../types";

/**
 * A wide hat of split bamboo woven over leaves (douli): a low cone, a rim
 * bound with a stouter strip, a wound knob at the point.
 */
export interface BambooHat {
  tip: Pt;
  /** Its ends' height, and how far it bows down in front. */
  rim: { left: number; right: number; y: number; bow: number };
  tones: { lit: string; base: string; deep: string };
  ink: string;
  /** What binds the rim and the knob. */
  bound: string;
}
export const hatDrape = ({ tip: [tx, ty], rim }: BambooHat) =>
  drape([
    [ty, tx - 0.6, tx + 0.6, 0],
    [rim.y, rim.left, rim.right, rim.bow],
  ]);
/** The weave: two sets of strips that cross, wider apart toward the rim. */
const weave = (hat: BambooHat) => {
  const on = hatDrape(hat),
    top = hat.tip[1] + 7,
    foot = hat.rim.y;
  let d = "";
  for (let i = -9; i <= 9; i++)
    for (const way of [1, -1]) {
      const run = [0, 0.5, 1].map((t): Pt => {
        const u = i * 0.17 + way * t * 0.42,
          { x, y } = on.spot(
            Math.max(-1, Math.min(1, u)),
            top + (foot - top) * t,
          );
        return [x, y];
      });
      d += smooth(run, false);
    }
  return d;
};
export const bambooHat = (k: Kit, hat: BambooHat) => {
  const {
      tip: [tx, ty],
      rim: { left, right, y },
      tones: { lit, base, deep },
      ink,
      bound,
    } = hat,
    on = hatDrape(hat);
  const foot = smooth(on.along(y, -1, 1, 13), false).replace(/^M/, "L");
  return (
    k.form(
      `M${tx} ${ty}Q${tx - 5} ${ty} ${tx - 9} ${ty + 6}Q${(left + tx) / 2 - 2} ${(ty + y) / 2 + 4} ${left} ${y}${foot}Q${(right + tx) / 2 + 2} ${(ty + y) / 2 + 4} ${tx + 9} ${ty + 6}Q${tx + 5} ${ty} ${tx} ${ty}Z`,
      k.linear(
        "bamboo",
        [left, y - 14, right, y],
        [
          [0, base],
          [0.26, lit],
          [0.56, base],
          [1, deep],
        ],
      ),
      line(weave(hat), deep, 1.1, 0.6) +
        line(
          on.level(ty + (y - ty) * 0.36) + on.level(ty + (y - ty) * 0.68),
          deep,
          1.7,
          0.7,
        ) +
        fading(k, "hatlight", on.along(y - 4), -16, "#ffffff", 0.28, true) +
        line(on.level(y - 0.6), ink, 7) +
        line(on.level(y - 1.2), bound, 4) +
        line(on.level(y - 2.2), "#ffffff", 1, 0.5),
    ) +
    path(
      `M${tx - 7} ${ty + 6}Q${tx - 6} ${ty - 5} ${tx} ${ty - 5}Q${tx + 6} ${ty - 5} ${tx + 7} ${ty + 6}Q${tx} ${ty + 9} ${tx - 7} ${ty + 6}Z`,
      bound,
      ` stroke="${ink}" stroke-width="1.8"`,
    ) +
    line(
      `M${tx - 5.4} ${ty + 1}Q${tx} ${ty + 3.6} ${tx + 5.4} ${ty + 1}`,
      ink,
      1,
      0.6,
    )
  );
};
/** Its shade on the brow, under the rim. */
export const underHat = (
  k: Kit,
  { rim: { left, right, y, bow } }: BambooHat,
  ink: string,
) => {
  const m = (left + right) / 2,
    l = left + 16,
    r = right - 16;
  return flat(
    `M${l} ${y - 2}Q${m} ${y + bow} ${r} ${y - 2}L${r - 6} ${y + 10}Q${m} ${y + bow + 14} ${l + 6} ${y + 10}Z`,
    k.linear(
      "hatshade",
      [0, y, 0, y + bow + 12],
      [
        [0, ink, 0.5],
        [1, ink, 0],
      ],
    ),
  );
};
