import {
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading, headShade } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { PUMPKIN } from "./cloth";
import { hoodBands } from "./hood-bands";

const { ink, rind, leaf } = PUMPKIN;
/** Each rib of the rind from the neck to the foot: how far out it swells. */
const RIBS = [-0.62, -0.22, 0.22, 0.62] as const;
const TOP = 112,
  FOOT = 165;
/** A place on the rib `u` round it, `t` of the way down. */
const onRib = (m: number, half: number, u: number, t: number): Pt => {
  const b = 1 - t;
  return [
    m + u * (b ** 3 * 16 + 3 * b * t * half * 1.16 + t ** 3 * 21),
    b ** 3 * TOP +
      3 * b * b * t * (TOP + 10) +
      3 * b * t * t * (FOOT - 12) +
      t ** 3 * FOOT,
  ];
};
/** A tunic as round as a pumpkin, over the hem of its own robe. */
const tunic = (k: Kit, dir: RedesignView) => {
  const [m, half] = dir === "left" ? [102, 34] : [100, 36];
  const side = half * 1.16,
    shape = `M${m - 16} ${TOP}C${m - side} ${TOP + 10} ${m - side} ${FOOT - 12} ${m - 21} ${FOOT}Q${m - 13} ${FOOT + 7} ${m - 7} ${FOOT + 1.8}Q${m} ${FOOT + 8} ${m + 7} ${FOOT + 1.8}Q${m + 13} ${FOOT + 7} ${m + 21} ${FOOT}C${m + side} ${FOOT - 12} ${m + side} ${TOP + 10} ${m + 16} ${TOP}Z`;
  return k.form(
    shape,
    clothFill(k, "rind", rind, [m - half, 126, m + half, 152]),
    RIBS.map((u, i) => {
      const run = [0, 0.25, 0.5, 0.75, 1].map((t) => onRib(m, half, u, t));
      return (
        fading(k, `s${i}`, run, 7, rind.deep, 0.75, true) +
        fading(k, `l${i}`, run, -6, rind.light, 0.55, true) +
        line(smooth(run, false), rind.deep, 1.7)
      );
    }).join("") + headShade(k, rind, [114, 134]),
  );
};
/** One vine leaf, its stalk at (0, 0), pointing down. */
const LEAF =
  "M0 -2Q6 -4 8 0Q12 1 10.6 5.4Q12 9 7 10.6Q4.6 15.6 0 18Q-4.6 15.6 -7 10.6Q-12 9 -10.6 5.4Q-12 1 -8 0Q-6 -4 0 -2Z";
const leaves: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [74, 113, 34],
    [126, 113, -34],
    [87, 116, 14],
    [113, 116, -14],
    [100, 117, 0],
  ],
  left: [
    [126, 113, -34],
    [78, 113, 26],
    [114, 116, -14],
    [90, 117, 8],
    [102, 118, -4],
  ],
  up: [
    [74, 113, 34],
    [126, 113, -34],
    [87, 116, 14],
    [113, 116, -14],
    [100, 117, 0],
  ],
};
const collar = (k: Kit, dir: RedesignView) =>
  leaves[dir]
    .map(([x, y, turn], i) =>
      group(
        path(
          LEAF,
          clothFill(k, `leaf${i}`, leaf, [-9, 0, 9, 14]),
          ' stroke-width="1.8"',
        ) +
          line(
            "M0 0V14M0 5L-5.6 3M0 5L5.6 3M0 9.4L-4 9M0 9.4L4 9",
            leaf.deep,
            1,
          ),
        `translate(${x} ${y}) rotate(${turn})`,
      ),
    )
    .join("");

/**
 * Duskveil "Pumpkin Lantern": a tunic ribbed and round as a pumpkin under a
 * collar of its leaves. Its own lantern stays in its hand.
 */
export const PUMPKIN_LANTERN: TailoredCostume = {
  // The old stripes ran over its eyes: the hood is banded here instead.
  whole: true,
  headdress: true,
  takesOff: ["scarf"],
  dress: ({ dir }) => ({
    body: {
      over: (k) => `<g stroke="${ink}">${tunic(k, dir) + collar(k, dir)}</g>`,
    },
    head: { over: (k) => hoodBands(k, dir) },
  }),
};
