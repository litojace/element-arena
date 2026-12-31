import type { TailoredCostume } from "../../types";
import { frostHat } from "./hat";
import { finSleeves, sailmakersJacket } from "./jacket";
import { heldNeedle } from "./needle";

/**
 * Glacelle "Frost Privateer": the ship's sailmaker, who sews with a thread of
 * frost, in a fur-trimmed jacket over a skirt of new sailcloth.
 */
export const GLACELLE: TailoredCostume = {
  dress: ({ dir }) => ({
    ...finSleeves(dir),
    body: {
      ...(dir === "left" && { under: heldNeedle(dir) }),
      over: (k) => sailmakersJacket(k, dir),
    },
    flame: { keep: "", over: (k) => frostHat(k, dir) },
  }),
};
