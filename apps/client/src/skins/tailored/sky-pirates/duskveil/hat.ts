import { dot, flat, group } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { broadHat, type BroadHat } from "../kit/broad-hat";
import { braid, GOLD } from "../kit/gold";
import { plume } from "../kit/plume";
import { FELT, GHOST, INK, ROPE } from "./cloth";

/** A plume that is hardly there any more, trailing off the back of the brim. */
const ghostPlume = (k: Kit) =>
  lit(
    plume(
      k,
      "ghost",
      [
        [0, 0, 1.8],
        [9, -14, 6],
        [22, -21, 7.4],
        [35, -18, 6.6],
        [43, -8, 5],
        [44, 2, 1],
      ],
      { lit: "#f2fff9", mid: "#a5f5d6", deep: "#4cc79f" },
      6,
    ),
    GHOST,
  );
const moon =
  dot(0, 0, 7.4, 7.4, INK) +
  dot(0, 0, 5.9, 5.9, GOLD.mid) +
  lit(
    flat("M2 -4.4A4.6 4.6 0 1 0 4 2.4A3.8 3.8 0 0 1 2 -4.4Z", "#eafff6"),
    GHOST,
  );
const PLUME: Record<RedesignView, readonly [u: number, turn: string]> = {
  down: [0.7, ""],
  left: [0.1, "rotate(6)"],
  up: [-0.7, "scale(-1 1)"],
};
const HAT: BroadHat = {
  head: "duskveil",
  felt: FELT,
  y: 58,
  brim: 20,
  crown: 26,
  top: 0.78,
  ends: [6, 3],
  sideEnds: [-1, 8],
  band: { cloth: ROPE, wide: 5.6 },
  trim: (d) => braid(d, 2.4),
  worn: (k, { round }, dir) => {
    const [u, turn] = PLUME[dir],
      root = round.spot(u, 54),
      pin = round.spot(dir === "left" ? -0.5 : 0, 53);
    return (
      group(
        ghostPlume(k),
        `translate(${root.x.toFixed(1)} ${root.y.toFixed(1)}) ${turn}`,
      ) +
      (dir === "up"
        ? ""
        : group(moon, `translate(${pin.x.toFixed(1)} ${pin.y.toFixed(1)})`))
    );
  },
};
export const cavalierHat = (k: Kit, dir: RedesignView) => broadHat(k, dir, HAT);
