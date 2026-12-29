import type { TailoredCostume } from "../../types";
import { foldedSleeves } from "../../folded-sleeves";
import { crescentShine } from "../../props/chestnut-touches";
import { tied } from "../bow";
import { BLEACHED, INDIGO, SHADE } from "../cloth";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { puffs } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.deep;
const sleeves = foldedSleeves({
  cut: {
    fabric: dye,
    ink: INK,
    ease: [2.6, 3, 5],
    cuff: { fabric: dye, share: 0.14, line: BLEACHED },
    bow: 3.4,
    crush: 0.55,
  },
  wrist: 0.62,
  span: [70, 122, 132, 148],
  shade: SHADE,
});
const robe = yukata({ dye, ink: INK, fit: ANKLE, printed: hemPrint(PRINT) }),
  bow = tied(puffs),
  // Before the ear, clear of the glyph at its left temple.
  pin = hairpin(blossom, 0.76, {
    down: [118, 57, 6],
    left: [96, 58, 0],
    up: [82, 57, -6],
  });
/** Pyranda "Cinnamon Tea": its chestnut in both paws, two quills and a blossom by the ear. */
export const PYRANDA: TailoredCostume = {
  ownRight: true,
  heldTouch: crescentShine,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        ...(dir === "left" && { under: bow(dir) }),
        over: (k) => robe(view)(k) + (dir === "up" ? bow(dir)(k) : ""),
      },
      head: { over: pin(dir) },
    };
  },
};
