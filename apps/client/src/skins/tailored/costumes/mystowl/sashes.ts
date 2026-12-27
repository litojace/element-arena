import {
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { flying } from "../../ribbon";
import type { Kit } from "../../types";
import { GREEN, LOTUS } from "./cloth";
import { ROUND } from "./gown";

/**
 * Two silk sashes, one green and one pink, wound round the waist and knotted
 * in front in a flower of loops, their ends left hanging.
 */
const band = (k: Kit, side: boolean) => {
  const on = ROUND[side ? "side" : "front"];
  const wound = (name: string, v0: number, v1: number, cloth: Fabric) =>
    path(
      on.band(v0, v1),
      clothFill(k, name, cloth, [72, 140, 128, 146]),
      ' stroke-width="1.6"',
    ) + line(on.level(v0 + 1.4, -0.8, 0.3), cloth.light, 0.9, 0.8);
  return wound("low", 143.4, 147.4, LOTUS) + wound("high", 139.4, 143.8, GREEN);
};
/** One loop of the bow about its knot at (0, 0), pointing up. */
const loop = (k: Kit, name: string, cloth: Fabric, turn: number, size = 1) =>
  group(
    path(
      "M0 0Q-5.6 -4 -4.8 -9.4Q-3.4 -13 0 -13Q3.4 -13 4.8 -9.4Q5.6 -4 0 0Z",
      clothFill(k, name, cloth, [-5, -10, 5, -4]),
      ' stroke-width="1.6"',
    ) +
      flat(
        "M0 -2.6Q-2.4 -6 -1.8 -9Q0 -10.6 1.8 -9Q2.4 -6 0 -2.6Z",
        cloth.deep,
        0.7,
      ),
    `rotate(${turn}) scale(${size})`,
  );
const bow = (k: Kit, x: number, y: number) =>
  group(
    loop(k, "l1", LOTUS, -112, 0.96) +
      loop(k, "l2", LOTUS, 112, 0.96) +
      loop(k, "l3", GREEN, -62) +
      loop(k, "l4", GREEN, 62) +
      path(
        smooth([
          [-3.4, -2.6],
          [0, -3.8],
          [3.4, -2.6],
          [3.8, 1.4],
          [0, 3.6],
          [-3.8, 1.4],
        ]),
        clothFill(k, "knot", GREEN, [-4, -3, 4, 3]),
        ' stroke-width="1.6"',
      ),
    `translate(${x} ${y})`,
  );
const ends = (k: Kit, x: number, y: number) =>
  flying(
    k,
    "e1",
    [
      [x - 1, y],
      [x - 5, y + 8],
      [x - 4.4, y + 15],
      [x - 7, y + 22.6],
    ],
    [3, 6.6],
    LOTUS,
  ) +
  flying(
    k,
    "e2",
    [
      [x + 1, y],
      [x + 4.6, y + 7],
      [x + 3.4, y + 14],
      [x + 6, y + 20.6],
    ],
    [3, 6.6],
    GREEN,
  );

export const sashes = (dir: RedesignView) => (k: Kit) => {
  if (dir === "up") return band(k, false);
  const [x, y] = dir === "left" ? [84, 146.4] : [100, 147.4];
  return band(k, dir === "left") + ends(k, x, y) + bow(k, x, y);
};
