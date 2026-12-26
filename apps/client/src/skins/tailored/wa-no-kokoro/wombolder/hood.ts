import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fading } from "../../folds";
import { headPast } from "../../round-head";
import type { Kit } from "../../types";
import { CREAM, GOLD, INK, RED } from "./cloth";

/**
 * The padded hood, round the whole head but for the face, as a daruma's body
 * goes up over its brow; a cream roll of lining frames the face.
 */
/** The opening's edge, over the brow and down to where the hood ends. */
const FACE: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [100, 67.6],
    [126, 70.6],
    [143, 82],
    [145, 98],
    [138, 112],
    [122, 121.4],
    [100, 124.4],
    [78, 121.4],
    [62, 112],
    [55, 98],
    [57, 82],
    [74, 70.6],
  ],
  left: [
    [80, 58.4],
    [86, 65],
    [98, 71.4],
    [108, 80],
    [114, 94],
    [113, 108],
    [106, 124],
  ],
};
const EDGE = {
  down: smooth(FACE.down),
  left: smooth(FACE.left, false),
};
/** All of the head on the hood's side of that edge; from the front, but the face. */
const COVERED: Record<RedesignView, string> = {
  // The other way round than the edge: a hole.
  down: `${smooth([...FACE.down].reverse())}M20 20H180V140H20Z`,
  left: `${EDGE.left}L180 140V20H60Z`,
  up: "M20 20H180V140H20Z",
};
const SEAMS: Record<RedesignView, readonly (readonly Pt[])[]> = {
  down: [
    [
      [100, 44],
      [100, 56],
      [100, 66],
    ],
  ],
  left: [
    [
      [112, 48],
      [128, 58],
      [140, 80],
      [140, 104],
    ],
  ],
  up: [
    [
      [100, 44],
      [100, 84],
      [100, 126],
    ],
  ],
};
const SWIRL =
  "M-10 4Q-10.4 -4 -3 -5Q3.6 -5.4 4 0Q3.6 3.8 0.2 3.2Q-2 2.2 -0.6 0.4M-10 4Q-1 8.4 9 3";
const curl = (at: Pt, turn: number, size: number, way: 1 | -1) =>
  `<g transform="translate(${at.join(" ")}) rotate(${turn}) scale(${size * way} ${size})">${line(SWIRL, GOLD.deep, 3.8)}${line(SWIRL, GOLD.base, 2.6)}${line("M-9 1.4Q-8 -3 -3 -3.8", GOLD.lit, 1)}</g>`;
const CURLS: Record<RedesignView, string> = {
  // The pebble it keeps on its head takes the place from the front.
  down: "",
  left: curl([116, 66], 30, 0.9, 1) + curl([128, 104], 8, 0.9, -1),
  up: curl([83, 86], -28, 1.3, -1) + curl([117, 86], 28, 1.3, 1),
};
/** In profile its end turns in over the brow; only the jaw cuts it off. */
const PAST_BROW = "M20 20H180V123.2H20Z";
/** The roll of lining along the edge. */
const roll = (edge: string) =>
  line(edge, INK, 9.4) +
  line(edge, CREAM.deep, 6.2) +
  line(edge, CREAM.base, 4.6) +
  line(edge, CREAM.light, 1.6, 0.8);
export const hood = (dir: RedesignView) => (k: Kit) => {
  const shell = k.form(
    headPast(dir, 5.4),
    clothFill(k, "hood", RED, [60, 48, 140, 120]),
    SEAMS[dir]
      .map(
        (run, i) =>
          fading(k, `hs${i}`, run, 8, RED.deep, 0.5) +
          fading(k, `hl${i}`, run, -7, RED.light, 0.4) +
          line(smooth(run, false), RED.deep, 1.2, 0.9),
      )
      .join("") + CURLS[dir],
  );
  return (
    k.cut(shell, COVERED[dir]) +
    (dir === "up"
      ? ""
      : dir === "down"
        ? roll(EDGE.down)
        : k.cut(roll(EDGE.left), PAST_BROW))
  );
};
