import { foldedSleeves } from "../../folded-sleeves";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { GOLD } from "../kit/gold";
import { HIDE, INK, LINEN, PAPRIKA, SAFFRON } from "./cloth";
import { spiceBall } from "./spice-ball";
import { cooksCap } from "./cooks-cap";
import { cooksVest, SASH_END } from "./vest";

const sleeves = foldedSleeves({
  cut: {
    fabric: LINEN,
    ink: INK,
    ease: [2.8, 4, 4.4],
    cuff: { fabric: SAFFRON, share: 0.16, line: GOLD.mid },
  },
  wrist: 0.64,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});

/**
 * Pyranda "Spice Raider": the ship's cook, who trades for spices in every sky
 * port, and warms the soup with a glowing brass spice ball.
 */
export const PYRANDA: TailoredCostume = {
  overTail: SASH_END,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, PAPRIKA, HIDE),
      ...sleeves(view),
      body: { over: (k) => cooksVest(k, dir) + spiceBall(k, dir) },
      flame: { keep: "", over: (k) => cooksCap(k, dir) },
    };
  },
};
