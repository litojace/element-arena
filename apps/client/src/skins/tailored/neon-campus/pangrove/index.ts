import { dot, line, path, smooth } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { neckOf } from "../props/shirt-collar";
import { GOLD, INK, RED, WHITE } from "./cloth";
import { heldStick, slungDrum } from "./drum";
import { shako } from "./shako";

const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: RED,
    ink: INK,
    ease: [2.8, 3, 3.6],
    cuff: { fabric: WHITE, share: 0.24, line: GOLD.mid },
  },
  { front, side, long: 0.62 },
);
/** One row of white braid across the chest, a gold button at each end. */
const braid =
  line("M-15 0Q-7 -2.4 0 1Q7 -2.4 15 0", RED.deep, 4.6) +
  line("M-15 0Q-7 -2.4 0 1Q7 -2.4 15 0", WHITE.base, 2.8) +
  [-15, 0, 15]
    .map(
      (x) =>
        dot(x, 0.4, 3.2, 3.2, INK) +
        dot(x, 0.4, 2.2, 2.2, GOLD.mid) +
        dot(x - 0.6, -0.3, 0.8, 0.8, "#ffffff"),
    )
    .join("");
const frogging = (on: Drape, dir: RedesignView) =>
  [125, 134, 143]
    .map((v) => sewn(braid, on.spot(frontOf(dir), v), 0.86))
    .join("");
/** Behind, a white braid follows the seams down to two buttons. */
const behind = (on: Drape) =>
  [-0.4, 0.4]
    .map((u) => line(smooth(on.down(u, 118, 160), false), WHITE.base, 2))
    .join("") + seam(on.down(0, 118, 160), RED, 1.4);
const tunic = (k: Kit, dir: RedesignView) =>
  seat(k, dir, WHITE) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: RED,
    ink: INK,
    sewnOn: (_, on) =>
      (dir === "up" ? behind(on) : frogging(on, dir)) +
      line(on.level(156.4), INK, 5) +
      line(on.level(156.4), WHITE.base, 3.2),
  });
/** The stand-up collar, bound in gold. */
const collar = (k: Kit, dir: RedesignView) => {
  const x = neckOf(dir),
    [l, r] = dir === "left" ? [18, 32] : [27, 27],
    dip = dir === "up" ? 120 : 122;
  const edge = `M${x - l} 114Q${x} ${dip + 5} ${x + r} 114`;
  return (
    path(
      `M${x - l} 107H${x + r}V114Q${x} ${dip + 5} ${x - l} 114Z`,
      clothFill(k, "collar", RED, [x - l, 108, x + r, 122]),
    ) +
    line(edge, INK, 5) +
    line(edge, GOLD.mid, 2.8)
  );
};

/**
 * Pangrove "Band Drummer": the marching band's beat in a braided red tunic and
 * a plumed shako, its snare on a white sling.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, WHITE),
      ...holding(sleeves(view), heldStick(view)),
      body: {
        over: (k) => tunic(k, dir) + slungDrum(k, dir) + collar(k, dir),
      },
      flame: { keep: "", over: (k) => shako(k, dir) },
    };
  },
};
