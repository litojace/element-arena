import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { roundCap, roundCapPlaces, type RoundCap } from "../kit/round-cap";
import { INK, NAVY, OILSKIN } from "./cloth";

const CROWN: RoundCap = {
  head: "wombolder",
  cloth: OILSKIN,
  brow: 63,
  nape: 71,
  top: 32,
  worn: ({ rib, level }, dir) =>
    (dir === "left" ? [-0.5, 0, 0.5] : [-0.5, 0, 0.5])
      .map(
        (u) =>
          line(rib(u, 1.6), OILSKIN.light, 1.5, 0.85) +
          line(rib(u), OILSKIN.deep, 1.7),
      )
      .join("") +
    line(level(8), INK, 8.6) +
    line(level(8), NAVY.base, 6) +
    line(level(9.6), NAVY.light, 1.1, 0.8),
};
/**
 * How far its brim reaches past the crown, from the viewer's left: short and
 * turned up over the brow, long down the nape, so rain runs off behind.
 */
const REACH: Record<RedesignView, readonly Pt[]> = {
  down: [
    [-14, 10],
    [-7, 4],
    [0, 1],
    [7, 4],
    [14, 10],
  ],
  left: [
    [-13, -1],
    [-6, 3],
    [0, 6],
    [8, 12],
    [17, 16],
  ],
  up: [
    [-14, 10],
    [-8, 14],
    [0, 16],
    [8, 14],
    [14, 10],
  ],
};
const brim = (k: Kit, dir: RedesignView) => {
  const { edge } = roundCapPlaces(dir, CROWN),
    last = edge.length - 1;
  const seamed = REACH[dir].map((_, i): Pt => {
    const [x, y] = edge[Math.round((i / 4) * last)];
    return [x, y - 3.6];
  });
  const lip = seamed.map(([x, y], i): Pt => {
    const [out, down] = REACH[dir][i];
    return [x + out, y + 4 + down];
  });
  const inside = smooth(seamed, false),
    outside = smooth(lip, false);
  return k.form(
    `${inside}${smooth([...lip].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "brim", OILSKIN, [48, 58, 152, 84]),
    line(inside, OILSKIN.deep, 4.4, 0.6) +
      line(
        smooth(
          lip.map(([x, y]): Pt => [x, y - 3.4]),
          false,
        ),
        OILSKIN.light,
        1.6,
        0.9,
      ) +
      line(outside, OILSKIN.deep, 3, 0.7),
  );
};
/** A sou'wester in yellow oilskin. */
export const oilskinHat = (k: Kit, dir: RedesignView) =>
  roundCap(k, dir, CROWN) + brim(k, dir);
