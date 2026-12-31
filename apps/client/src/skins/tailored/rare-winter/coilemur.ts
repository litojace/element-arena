import { line } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment } from "../alma-mexicana/garment";
import type { Drape } from "../drape";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import { bobbleHat } from "./kit/bobble-hat";
import { RED, SNOW } from "./kit/cloth";
import { knitRoll, plainKnit } from "./kit/knit";
import { roundNeck } from "./kit/scarf";

const INK = "#2c4a6e";
const WOOL = fabric("cotton", "#86c4ee", { light: "#d8f1ff", deep: "#3d74a8" });
const SWEATER = cutTo({ hem: 153, wide: [33.4, 32.6] });
const { front, left, side, far } = ARM_POSES.coilemur;
const LONG = 0.7;
const sleeves = pairOfSleeves(
  {
    fabric: WOOL,
    ink: INK,
    ease: [2.8, 3.8, 2.6],
    cuff: { fabric: WOOL, share: 0.18, line: WOOL.deep },
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** One plain white band round the chest, knitted in. */
const band = (on: Drape) =>
  line(on.level(134.6), WOOL.deep, 12.4, 0.5) +
  line(on.level(134), SNOW.base, 10.6) +
  line(on.level(138), SNOW.deep, 2.4, 0.5) +
  plainKnit(on, SNOW, [131.6, 136]);
const sweater = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SWEATER,
    cloth: WOOL,
    ink: INK,
    woven: (_, on) => plainKnit(on, WOOL, [121, 125.4, 143, 147.4]),
    sewnOn: (_, on) => band(on),
  }) +
  knitRoll(
    SWEATER.on[dir === "left" ? "side" : "front"].level(152),
    WOOL,
    INK,
    7,
  ) +
  knitRoll(roundNeck(dir, 0, 0), WOOL, INK, 7.4);

/** Coilemur "Frost Fuse": a wool sweater with one white band, a red bobble hat. */
export const COILEMUR: TailoredCostume = {
  overTail: { hem: [155.6, 160.2], longer: 7 },
  bareWrists: true,
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => sweater(k, view.dir) },
    // The magnet on its ear stays, over the hat.
    head: {
      over: (k) =>
        bobbleHat(k, view.dir, {
          cut: {
            head: "coilemur",
            brow: 65,
            nape: 66,
            top: 41,
            // Between its ears, and in profile over the tuft on its brow.
            past: view.dir === "left" ? -4 : -9,
            round: 5,
          },
          wool: RED,
          ink: INK,
          ribs: 9,
          cuff: { cloth: SNOW, wide: 9 },
          pompom: { r: 7.4, cloth: SNOW },
        }),
    },
  }),
};
