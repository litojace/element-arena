import { line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn } from "../../drape";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { dungarees } from "../props/dungarees";
import { inked } from "../props/inked";
import { shirtCollar } from "../props/shirt-collar";
import { BRASS, CANVAS, CREAM, INK, RED, SPROUT, STRAW } from "./cloth";
import { heldCan } from "./watering-can";

const { front, side } = ARM_POSES.wombolder;
/** Rolled up over the forearms, ready to dig. */
const sleeves = sleevesPawOut(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.8, 3.4, 3.8],
    cuff: { fabric: CREAM, share: 0.32, line: CREAM.deep },
  },
  { front, side, long: 0.5 },
);
/** The bib's pocket, this spring's first seedling riding in it. */
const pocket =
  line("M0 -3Q-.6 -8 .4 -11", INK, 4) +
  inked(
    path("M.2 -10Q-8.6 -9 -10 -16.6Q-1.6 -18 .2 -10Z", SPROUT) +
      path("M.4 -10.6Q8.4 -11 9 -19Q.6 -19.4 .4 -10.6Z", "#a9ec62"),
    INK,
    1.7,
  ) +
  line("M0 -3Q-.6 -8 .4 -11", SPROUT, 1.8) +
  line("M-1.6 -11.6Q-4.6 -13 -7.4 -15.4M1.8 -12.4Q4.6 -14 6.8 -17", INK, 0.9) +
  inked(path("M-8 -4.6H8V5Q0 8.4 -8 5Z", CANVAS.base), CANVAS.deep) +
  line("M-7 -2H7", CANVAS.light, 1.1);
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, CANVAS) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: CREAM,
    ink: INK,
    sewnOn: (kit, on) =>
      dungarees(kit, on, dir, {
        cloth: CANVAS,
        thread: "#e6e49a",
        button: BRASS,
      }) + (dir === "up" ? "" : sewn(pocket, on.spot(frontOf(dir), 144))),
  }) +
  shirtCollar(k, dir, CREAM);
const HAT: StrawHat = {
  head: "wombolder",
  straw: STRAW,
  y: 61,
  brim: 17,
  crown: 21,
  cut: [0.72, 0.92],
  dome: 6,
  band: { cloth: RED, wide: 6 },
};

/**
 * Wombolder "Garden Club Keeper": green dungarees with a seedling in the bib,
 * a straw hat against the sun and the club's watering can.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CANVAS),
      ...holding(sleeves(view), heldCan(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
