import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { headBand } from "../../nova-vanguard/kit/head-band";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { GOLD } from "../kit/gold";
import { INK, RED } from "./cloth";

const BAND: TiltedRing = {
  head: "coilemur",
  brow: 69,
  nape: 77,
  tall: 11,
  thick: 1.4,
};
/** Knotted at the side, two long ends hanging from it, a coin sewn to each. */
const knot = (k: Kit) =>
  k.form(
    "M-3 2Q-9 12 -8 28L-2.6 25L1.6 29Q4 14 3 2Z",
    clothFill(k, "enda", RED, [-8, 4, 3, 26]),
    line("M-2 5Q-4 14 -3.6 22", RED.light, 1.3, 0.7),
  ) +
  k.form(
    "M0 1Q8 8 12 23L6 21.6L3.4 26Q0 14 -3 3Z",
    clothFill(k, "endb", RED, [-2, 4, 12, 22]),
    line("M3 6Q7 12 7.6 18", RED.light, 1.3, 0.7),
  ) +
  path(
    "M-6 -4.8Q0 -8.4 6 -4.8Q8.6 0 6 4.6Q0 7.6 -6 4.6Q-8.6 0 -6 -4.8Z",
    RED.base,
    "",
  ) +
  line("M-2.6 -3.6Q-4 0 -2.4 3M2.8 -3.8Q4 0 2.6 3.2", RED.deep, 1.3) +
  line("M-4 -4.4Q0 -6.4 3 -5.2", RED.light, 1.3);
const coin =
  dot(0, 0, 3.6, 3.6, INK) +
  dot(0, 0, 2.4, 2.4, GOLD.mid) +
  dot(-0.6, -0.7, 0.9, 0.9, GOLD.lit);
const KNOT: Record<RedesignView, readonly [i: number, turn: number]> = {
  down: [8, -24],
  left: [6, -8],
  up: [0, 24],
};
export const headband = (k: Kit, dir: RedesignView) => {
  const row = ringEdges(BAND, dir)(0.5),
    [i, turn] = KNOT[dir],
    [x, y] = row[Math.min(i, row.length - 1)];
  return (
    headBand(
      k,
      dir,
      BAND,
      RED,
      (run) =>
        line(run(0.14), "#ffd9a0", 1.5, 0.9) +
        line(run(0.86), "#ffd9a0", 1.5, 0.9) +
        line(run(0.5), RED.deep, 1.3, 0.6),
    ) +
    (dir === "up"
      ? ""
      : [dir === "left" ? 1 : 2, dir === "left" ? 3 : 4]
          .map((n) => group(coin, `translate(${row[n][0]} ${row[n][1]})`))
          .join("")) +
    group(knot(k), `translate(${x} ${y}) rotate(${turn})`)
  );
};
