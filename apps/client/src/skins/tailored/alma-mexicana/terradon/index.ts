import { group, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { PLATES } from "../../costumes/terradon/shell";
import { holding } from "../../holding";
import { onOpenPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { bowlHat, COBALT, flower, glaze, jar, YELLOW } from "../props/talavera";
import { BLUE, CREAM, INK, PAW } from "./cloth";
import { smock } from "./smock";

const { front, side } = ARM_POSES.terradon;
/** Its heavy arm bent at the elbow, the jar on its palm. */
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
          [123, 122.2, 9.4],
          [129.8, 128.2, 8.8],
          [133.2, 135.7, 7.6],
        ],
        wrist: 1,
      },
      side: {
        spine: [
          [89, 121, 8.4],
          [81.5, 124, 8.8],
          [74.8, 129.2, 8.4],
          [71.8, 136, 7],
        ],
        wrist: 1,
      },
    },
  },
);
/** The jar on its palm, carried as something heavy is. */
const carried = (view: TailorView) =>
  onOpenPalm(
    view,
    {
      down: { palm: [54.9, 148.1], wrist: [66.8, 135.7] },
      left: { palm: [57.3, 149.6], wrist: [71.3, 136] },
    },
    { fur: PAW.fur },
    (k, [x, y]) =>
      slungProp("jar", group(jar(k), `translate(${x + 16.5} ${y - 13.4})`)),
  );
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
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => smock(k, dir) },
      wings: { over: (k) => shell(k, dir) },
      flame: {
        under: (k) => bowlHat(k, dir).ring,
        over: (k) => bowlHat(k, dir).bowl,
      },
    };
  },
};
