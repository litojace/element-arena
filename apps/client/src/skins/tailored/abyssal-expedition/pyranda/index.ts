import type { RedesignView } from "../../../../champion-redesign/registry";
import { line } from "../../../../champion-redesign/kit";
import { foldedSleeves } from "../../folded-sleeves";
import { holding } from "../../holding";
import { trousersOf } from "../../trousers";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { cutWhole } from "../../over-tail/cut-whole";
import { flapOverTail } from "../../over-tail/flap";
import { diveSuit } from "../props/dive-suit";
import { STEEL } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { CORAL, CREAM, INK, SUIT } from "./cloth";
import { diveMask } from "./dive-mask";
import { lifeVest } from "./life-vest";
import { heldStarfish } from "./starfish";

const sleeves = foldedSleeves({
  cut: {
    fabric: SUIT,
    ink: INK,
    ease: [2.6, 2.8, 3],
    cuff: { fabric: CORAL, share: 0.16, line: CORAL.light },
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});
/** The vest's tail flap, in the wetsuit's rubber, bound and quilted in coral. */
const OVER_TAIL = flapOverTail({
  top: 152,
  foot: 167,
  wide: [15, 18.4],
  cut: "round",
  cloth: SUIT,
  worn: (_, on, edge) =>
    line(on.level(161.4), CREAM.base, 1.6, 0.9) +
    line(edge, CORAL.deep, 8) +
    line(edge, CORAL.base, 6) +
    line(edge, CORAL.light, 1.3, 0.8),
  // Under the last roll of the vest.
  hungBy: (k) => cutWhole(k, lifeVest(k, "up"), "M82 140H118V164H82Z"),
});
const clothes = (k: Kit, dir: RedesignView) =>
  diveSuit(k, dir, { cloth: SUIT, ink: INK, tape: CORAL.base }) +
  lifeVest(k, dir) +
  neckRing(k, dir, STEEL, INK) +
  (dir === "left" ? heldStarfish(dir)(k) : "");
/** From the front both paws carry it, so it is gone when they go up. */
const carried = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? { armL: { under: heldStarfish(dir) } }
    : {};

/**
 * Pyranda "Coral Rescuer": a fat coral life vest, a snorkel mask pushed up,
 * and today's patient, a starfish with a bandaged arm, safe in its paws.
 */
export const PYRANDA: TailoredCostume = {
  overTail: OVER_TAIL,
  heldOff: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SUIT),
      ...holding(sleeves(view), carried(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "" },
      head: { over: (k) => diveMask(k, dir) },
    };
  },
};
