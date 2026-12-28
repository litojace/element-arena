import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, SASH, SOOT } from "./cloth";

/**
 * A stoker's headscarf, folded wide and wound round under the horns: the flame
 * comes up out of the middle of it.
 */
const RING = {
  head: "cindrake",
  brow: 72,
  nape: 82,
  tall: 14,
  thick: 1.6,
} as const;
const edges = (dir: RedesignView) => {
  const at = ringEdges(RING, dir),
    // In between the horns' roots, which stand before it.
    share = dir === "left" ? 0.95 : 0.97;
  return (t: number) => at(t).map(([x, y]): Pt => [100 + (x - 100) * share, y]);
};
/** Dots printed on it, in two rows that go round. */
const print = (at: (t: number) => Pt[]) =>
  [0.3, 0.68]
    .map((t, row) =>
      at(t)
        .slice(row ? 1 : 0, -1)
        .map(([x, y], i, all) => {
          const [nx, ny] = all[i + 1] ?? [x + 6, y];
          const narrow = Math.min(1, Math.abs(nx - x) / 9);
          return dot(
            (x + nx) / 2,
            (y + ny) / 2,
            1.9 * narrow,
            1.9,
            "#ffe2b0",
            0.95,
          );
        })
        .join(""),
    )
    .join("");
/** The knot, and its two ends hanging as they fall. */
const knot = (k: Kit) =>
  k.form(
    "M-1 1Q-9 8 -10 24L-3.4 20.4L1.4 25Q3 10 3 1Z",
    clothFill(k, "tail1", SOOT, [-10, 2, 4, 22]),
    line("M-1 4Q-5 11 -5 20", SOOT.light, 1.2, 0.6) +
      line("M-10 23L-3.4 19.4L1.4 24", SASH.base, 3.2),
  ) +
  k.form(
    "M0 0Q8 4 12 18L5.6 17L3.4 22Q-1 10 -3 2Z",
    clothFill(k, "tail2", SOOT, [-2, 2, 12, 18]),
    line("M2 4Q6 9 7 15", SOOT.light, 1.2, 0.6) +
      line("M12 17L5.6 16L3.4 21", SASH.base, 3.2),
  ) +
  path(
    "M-6 -4.6Q0 -8 6 -4.6Q8.4 0 6 4.4Q0 7.4 -6 4.4Q-8.4 0 -6 -4.6Z",
    SOOT.base,
    "",
  ) +
  line("M-3 -3.4Q-4.4 0 -2.6 3M2.6 -3.8Q4 0 2.4 3.4", SOOT.light, 1.2, 0.75);
/** A burner's little valve wheel, pinned on for luck. */
const pin =
  dot(0, 0, 6.4, 6.4, INK) +
  dot(0, 0, 5, 5, GOLD.mid) +
  line(
    "M0 -4.4V4.4M-4.4 0H4.4M-3.1 -3.1L3.1 3.1M3.1 -3.1L-3.1 3.1",
    GOLD.deep,
    1.1,
  ) +
  dot(0, 0, 1.9, 1.9, GOLD.lit);
const KNOT: Record<RedesignView, string> = {
  down: "",
  left: "translate(141 73) rotate(-16)",
  up: "translate(100 80)",
};
export const headscarf = (k: Kit, dir: RedesignView) => {
  const at = edges(dir),
    top = smooth(at(0), false),
    low = smooth([...at(1)].reverse(), false).replace("M", "L");
  const middle = at(0.5);
  return (
    k.form(
      `${top}${low}Z`,
      clothFill(k, "scarf", SOOT, [62, 60, 138, 78]),
      print(at) +
        (dir === "down" ? [2, 6] : [3, 6])
          .map((i) => {
            const [x, y] = middle[i];
            return fold(
              k,
              `sc${i}`,
              [
                [x - 14, y - 3],
                [x, y + 1],
                [x + 13, y + 2],
              ],
              -4,
              SOOT,
              { depth: 0.5 },
            );
          })
          .join("") +
        line(smooth(at(0.98), false), SASH.deep, 5.4) +
        line(smooth(at(0.98), false), SASH.base, 3.8),
    ) +
    (dir === "down"
      ? group(pin, `translate(${middle[4][0]} ${middle[4][1] - 1})`)
      : group(knot(k), KNOT[dir]))
  );
};
