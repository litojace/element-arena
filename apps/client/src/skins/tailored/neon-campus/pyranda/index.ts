import { group } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { foldedSleeves } from "../../folded-sleeves";
import { holding } from "../../holding";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { shirtCollar } from "../props/shirt-collar";
import { apron, APRON_ENDS } from "./apron";
import { cake } from "./cake";
import { CREAM, INK, ORANGE, SLACKS } from "./cloth";
import { toque } from "./toque";

const sleeves = foldedSleeves({
  cut: {
    fabric: ORANGE,
    ink: INK,
    ease: [2.6, 3, 3.4],
    cuff: { fabric: CREAM, share: 0.18, line: ORANGE.light },
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
/** On its plate between both paws. */
const PLACE: Record<"down" | "left", string> = {
  down: "translate(100 154.6) scale(1.06)",
  left: "translate(71 154) scale(1.04)",
};
const heldCake = (dir: "down" | "left") => (k: Kit) =>
  slungProp("cake", group(cake(k), PLACE[dir]));
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, SLACKS) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: ORANGE,
    ink: INK,
    sewnOn: (kit, on) => apron(kit, on, dir),
  }) +
  shirtCollar(k, dir, ORANGE) +
  (dir === "left" ? heldCake(dir)(k) : "");
/** From the front both paws carry it, so it is gone when they go up. */
const carried = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest" ? { armL: { under: heldCake(dir) } } : {};

/**
 * Pyranda "Bake Club Chef": a scalloped apron, a toque puffed as high as the
 * dough, and the strawberry cake straight from the oven.
 */
export const PYRANDA: TailoredCostume = {
  overTail: APRON_ENDS,
  earThrough: false,
  heldOff: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SLACKS),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => toque(k, dir) },
    };
  },
};
