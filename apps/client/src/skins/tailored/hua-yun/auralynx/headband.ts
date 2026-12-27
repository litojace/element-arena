import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { browBand } from "../brow-band";
import { BLACK, GOLD, INK, JADE } from "./cloth";

/** A black silk band round the brow, a smooth piece of jade set on it. */
const JADE_AT: Partial<Record<RedesignView, readonly [at: Pt, wide: number]>> =
  {
    down: [[100, 69.6], 1],
    left: [[72, 71.4], 0.72],
  };
export const headband = (dir: RedesignView) => (k: Kit) => {
  const set = JADE_AT[dir];
  const jade =
    set &&
    (([[x, y], wide]) => {
      const oval = (r: number, color: string) =>
        dot(x, y, +((8 + r) * wide).toFixed(1), 6 + r, color);
      return (
        oval(2.2, INK) +
        oval(1, GOLD) +
        oval(-0.6, JADE.deep) +
        dot(x - 0.4, y - 0.6, 6.4 * wide, 4.6, JADE.base) +
        line(
          `M${x - 4 * wide} ${y - 2}Q${x - 1} ${y - 4} ${x + 2.4 * wide} ${y - 2.8}`,
          JADE.lit,
          1.5,
        )
      );
    })(set);
  return browBand(k, dir, { cloth: BLACK, ink: INK, wide: 6.6 }) + (jade ?? "");
};
