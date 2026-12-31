import { group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { broadHat, type BroadHat } from "../kit/broad-hat";
import { braid, GOLD } from "../kit/gold";
import { plume } from "../kit/plume";
import { INK, PAPER, PLUM, WINE } from "./cloth";

/** A writing quill, its cut point at (0, 0), leaning back off the hat. */
const quill = (k: Kit) =>
  line("M0 0L3 -8", INK, 4.4) +
  line("M0 0L3 -8", GOLD.lit, 2) +
  plume(
    k,
    "quill",
    [
      [2.4, -6, 1.6],
      [7, -15, 5.4],
      [14, -26, 6.4],
      [22, -37, 5],
      [30, -46, 0.8],
    ],
    { lit: PAPER.light, mid: "#f7ddb0", deep: "#c98a4e" },
    5,
  );
const QUILL: Record<RedesignView, readonly [x: number, turn: string]> = {
  down: [0.62, "rotate(4)"],
  left: [0.2, "rotate(12)"],
  up: [-0.62, "scale(-1 1) rotate(4)"],
};
const HAT: BroadHat = {
  head: "mystowl",
  felt: PLUM,
  y: 62,
  brim: 21,
  crown: 30,
  top: 0.72,
  ends: [-5, -5],
  sideEnds: [2, -4],
  band: { cloth: WINE, wide: 7 },
  trim: (d) => braid(d, 2.8),
  worn: (k, { round }, dir) => {
    const [u, turn] = QUILL[dir],
      { x, y } = round.spot(u, 57);
    return group(
      quill(k),
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) ${turn}`,
    );
  },
};
export const quartermastersHat = (k: Kit, dir: RedesignView) =>
  broadHat(k, dir, HAT);
