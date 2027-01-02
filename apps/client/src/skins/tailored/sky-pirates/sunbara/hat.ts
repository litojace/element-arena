import { clothFront, edgeOn, roundShape } from "../../props/edge-on";
import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { broadHat, type BroadHat } from "../kit/broad-hat";
import { braid, GOLD } from "../kit/gold";
import { FELT, INK, SASH } from "./cloth";

/** Its pin: the sun, short rays all round. */
const sunPin =
  Array.from({ length: 10 }, (_, i) =>
    group(
      path(
        "M-2.6 -6L0 -12.4L2.6 -6Z",
        i % 2 ? SASH.base : GOLD.mid,
        ' stroke-width="1.6"',
      ),
      `rotate(${i * 36})`,
    ),
  ).join("") +
  dot(0, 0, 7.4, 7.4, INK) +
  dot(0, 0, 5.9, 5.9, "#ffd84f") +
  dot(0, 0, 3.6, 3.6, "#ff9a3a") +
  line("M-4 -1.6A4.4 4.4 0 0 1 0 -4.4", "#fffbe0", 1.5);
const HAT: BroadHat = {
  head: "sunbara",
  felt: FELT,
  y: 60,
  brim: 17,
  crown: 25,
  top: 0.74,
  ends: [-8, -8],
  sideEnds: [-2, 1],
  band: { cloth: SASH, wide: 5.8 },
  trim: (d) => braid(d, 2.8),
  worn: (_, { round }, dir) => {
    if (dir === "up") return "";
    if (dir === "left")
      return edgeOn(clothFront(round, 52), {
        shape: roundShape(8.4),
        wall: GOLD.deep,
        face: sunPin,
        deep: 2.4,
        wide: 0.5,
      });
    const { x, y } = round.spot(0, 52);
    return group(sunPin, `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1)`);
  },
};
export const skippersHat = (k: Kit, dir: RedesignView) => broadHat(k, dir, HAT);
