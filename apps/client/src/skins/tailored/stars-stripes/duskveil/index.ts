import { flat, line } from "../../../../champion-redesign/kit";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn } from "../../drape";
import type { TailoredCostume } from "../../types";
import { BAND, FELT, INK } from "./cloth";
import { coat, coatSleeves } from "./coat";
import { lamp } from "./lamp";

const HAT: StrawHat = {
  head: "duskveil",
  straw: FELT,
  y: 61,
  brim: 16,
  crown: 22,
  cut: [0.72, 0.9],
  dome: 3,
  tipInside: true,
  band: { cloth: BAND, wide: 7 },
  plaited: false,
  // Pinched in front, a small feather in the band.
  worn: (_, on, dir) => {
    const { x, y } = on.spot(dir === "left" ? -0.5 : 0, 41);
    const feather = "M0 5Q-5 -4 0 -16Q6 -5 0 5Z";
    return (
      line(
        `M${x - 6} ${y - 3}Q${x - 1} ${y + 5} ${x - 4} ${y + 12}M${x + 7} ${y - 3}Q${x + 3} ${y + 5} ${x + 5} ${y + 11}`,
        FELT.deep,
        2.6,
        0.8,
      ) +
      sewn(
        line(feather, INK, 3.6) +
          flat(feather, "#c23a4c") +
          line("M0 4V-12M0 -2L-2 -5M0 -2L2.4 -5M0 -6L-1.6 -9", "#ffc9b8", 0.9),
        on.spot(dir === "up" ? -0.5 : dir === "left" ? 0.12 : 0.5, 55),
      )
    );
  },
};
/** The hood from the hat down: its tip is folded up in the crown. */
const UNDER_HAT = "M-40 58H240V260H-40Z";

/**
 * Duskveil "Film Noir": the detective of a rainy night, only two eyes to be
 * seen between the turned-up collar and the fedora.
 */
export const DUSKVEIL: TailoredCostume = {
  heldOff: true,
  dress: (view) => ({
    ...coatSleeves(view),
    body: { over: (k) => coat(k, view.dir) },
    tail: { over: lamp },
    head: { keep: UNDER_HAT },
    flame: { over: (k) => strawHat(k, view.dir, HAT) },
  }),
};
