import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import { HEADS } from "../../../../champion-redesign/plush/base";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { twistedCord } from "../../edging";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { INK, ROPE } from "./cloth";

/**
 * The hachimaki of a festival: a cotton cloth twisted into a rope and tied
 * round the brow, its two ends standing up over the left temple. The fire on
 * its head burns up through the ring.
 */
const ROUND_BROW: Record<RedesignView, readonly Pt[]> = {
  down: [
    [50, 80],
    [78, 71.4],
    [100, 70],
    [122, 71.4],
    [150, 80],
  ],
  left: [
    [50, 78],
    [80, 72],
    [102, 72.6],
    [124, 76],
    [150, 87],
  ],
  up: [
    [50, 75],
    [78, 85.6],
    [100, 87],
    [122, 85.6],
    [150, 75],
  ],
};
/** The knot and its ends. */
const TIED: Record<
  RedesignView,
  readonly [x: number, y: number, turn: number]
> = {
  down: [129, 73, 14],
  left: [108, 73, 4],
  up: [70, 82, -16],
};
const knot = ([x, y, turn]: readonly [number, number, number]) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${twistedCord(
    [
      [-1, 0],
      [-5, -7],
      [-10, -11],
    ],
    6,
    ROPE,
    5,
  )}${twistedCord(
    [
      [1, 0],
      [6, -7],
      [11, -10],
    ],
    6,
    ROPE,
    5,
  )}${path(
    "M-6.6 -4.6Q0 -7.6 6.6 -4.6Q8.4 0 6.6 4.6Q0 7.6 -6.6 4.6Q-8.4 0 -6.6 -4.6Z",
    ROPE[0],
    ` stroke="${INK}" stroke-width="1.9"`,
  )}<path d="M-2.4 -5.4Q0.6 0 -2.4 5.4M2.4 -5.4Q5 0 2.4 5.4" fill="none" stroke="${ROPE[1]}" stroke-width="1.4"/></g>`;
/** The head's outline in each view, `by` wider on both sides. */
const headPast = (dir: RedesignView, by: number) => {
  const wider = 1 + by / 43;
  return HEADS[dir === "left" ? "muzzle" : "front"].replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) => `${+(98 + (+x - 98) * wider).toFixed(1)} ${y}`,
  );
};
/** It goes on round the head: cut where the head turns away, not ended there. */
const round = (k: Kit, dir: RedesignView) => {
  const run = ROUND_BROW[dir];
  return (
    k.cut(line(smooth(run, false), INK, 11), headPast(dir, 3.8)) +
    k.cut(twistedCord(run, 8, ROPE, 17), headPast(dir, 2.1))
  );
};
export const headband = ({ dir }: TailorView): TailoredLayers => ({
  // On the hat's layer, which stays with the head: the flame's own sways.
  hat: { over: (k) => round(k, dir) + knot(TIED[dir]) },
});
