import { group, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { ClosedPaw } from "../../closed-paw";
import { PLATES } from "../../costumes/terradon/shell";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { bowlHat, COBALT, flower, glaze, jar, YELLOW } from "../props/talavera";
import { BLUE, CREAM, INK, PAW } from "./cloth";
import { smock } from "./smock";

const { front, side } = ARM_POSES.terradon;
/** Its heavy arm bent at the elbow, the jar's ear in the paw. */
const sleeves = sleevesPawOut(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.4, 2.8, 3.4],
    cuff: { fabric: BLUE, share: 0.16, line: YELLOW },
    crush: 0.7,
  },
  {
    front,
    side,
    long: 0.74,
    out: {
      front: {
        spine: [
          [114, 119.6, 8.4],
          [126, 123, 9.4],
          [135, 131, 8.8],
          [139.6, 141, 7.6],
        ],
        wrist: 1,
      },
      side: {
        spine: [
          [89, 121, 8.4],
          [79, 125, 8.8],
          [70, 132, 8.4],
          [66, 141, 7],
        ],
        wrist: 1,
      },
    },
  },
);
const GRIP: Record<RedesignView, ClosedPaw> = {
  down: { ...PAW, at: [59, 150], lean: 0, wrist: [60.4, 141], size: 1.14 },
  left: { ...PAW, at: [63, 150], lean: 0, wrist: [65.6, 141], size: 1.1 },
  up: {
    ...PAW,
    at: [141, 150],
    lean: 0,
    back: -1,
    wrist: [139.6, 141],
    size: 1.14,
  },
};
const held = (dir: RedesignView) => (k: Kit) => {
  const [x, y] = GRIP[dir].at;
  return slungProp(
    "jar",
    group(jar(k), `translate(${x} ${y}) scale(${dir === "up" ? -1 : 1} 1)`),
  );
};
/** The middle of a plate, from the places it is drawn through. */
const middleOf = (plate: string) => {
  const at = [...plate.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [
    +m[1],
    +m[2],
  ]);
  return [0, 1].map((i) => at.reduce((sum, p) => sum + p[i], 0) / at.length);
};
/** Every plate of its shell a glazed tile. */
const shell = (k: Kit, dir: RedesignView) =>
  PLATES[dir]
    .map((plate, i) => {
      const [x, y] = middleOf(plate);
      return k.form(
        plate,
        glaze(k, `plate${i}`, [x - 14, y - 12, x + 14, y + 14]),
        line(plate, COBALT, 4) +
          line(plate, YELLOW, 1) +
          group(flower(7.6), `translate(${x.toFixed(1)} ${y.toFixed(1)})`),
        { extra: ' stroke-width="1.4"' },
      );
    })
    .join("");

/**
 * Terradon "Talavera": a potter of Puebla, its shell set with glazed tiles,
 * a painted bowl upturned on the head with the sprout growing through its foot.
 */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, BLUE),
      ...holding(sleeves(view), inPawOut(dir, GRIP[dir], held(dir))),
      body: { over: (k) => smock(k, dir) },
      wings: { over: (k) => shell(k, dir) },
      flame: {
        under: (k) => bowlHat(k, dir).ring,
        over: (k) => bowlHat(k, dir).bowl,
      },
    };
  },
};
