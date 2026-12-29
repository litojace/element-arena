import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { WAIST } from "../../hua-yun/middle-jacket";
import { flapOverTail } from "../../over-tail/flap";
import { pleated } from "../../pleats";
import { hem } from "../../folds";
import type { Kit } from "../../types";
import { kilt } from "../kilt";
import { CARNELIAN, GOLD, LAPIS, LINEN, TURQUOISE } from "../metal";
import { scales } from "../scales";
import { tunic } from "../tunic";
import { APRON, BOLT, INK, SCALE } from "./cloth";

/** A bolt of lightning, round (0, 0). */
export const bolt = (size = 1) =>
  group(
    flat("M2.4 -7L-4 1H-0.6L-2.6 7.4L4.4 -1.4H0.8Z", INK) +
      `<g transform="scale(.72)">${flat("M2.4 -7L-4 1H-0.6L-2.6 7.4L4.4 -1.4H0.8Z", BOLT)}</g>`,
    `scale(${size})`,
  );
/** Scales to the waist over a short pleated kilt. */
export const corselet = (dir: RedesignView) => (k: Kit) =>
  tunic(k, dir, {
    cloth: SCALE,
    ink: INK,
    cut: WAIST,
    foot: 147,
    soft: 0,
    worn: (_, on) =>
      scales(on, { from: 112, to: 150, rows: 7, count: 11 }, SCALE, TURQUOISE) +
      hem(on.level(147), SCALE, GOLD.base, GOLD.lit, 1.2),
  }) +
  kilt(k, dir, {
    apron: {
      cloth: APRON,
      worn: (on, from, to) => {
        const { x, y } = on.spot((from + to) / 2, 155);
        return (
          line(on.level(148.6), TURQUOISE, 1.6) +
          group(bolt(0.9), `translate(${x.toFixed(1)} ${(y - 0.4).toFixed(1)})`)
        );
      },
    },
  });
/** The fall of the kilt behind: pleated linen bound in gold, the bolt on it. */
export const KILT_FALL = flapOverTail({
  top: 145,
  foot: 164,
  wide: [16.4, 20],
  cloth: LINEN,
  worn: (k, on, edge) =>
    pleated(on, 9, 0.8).relief(143, 170, LINEN.deep, LINEN.light) +
    line(edge, GOLD.deep, 6.6) +
    line(edge, GOLD.base, 4.8) +
    line(edge, GOLD.lit, 1.2, 0.9) +
    line(on.level(159.6, -0.8, 0.8), TURQUOISE, 1.8) +
    group(bolt(0.94), "translate(100 153.6)"),
});
export const COLLAR = {
  rows: [LAPIS, TURQUOISE, CARNELIAN],
  drops: TURQUOISE,
  ink: INK,
};
