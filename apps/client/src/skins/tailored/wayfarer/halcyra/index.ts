import { raisedWingSleeves } from "../../raised-wing-sleeves";
import type { TailoredCostume } from "../../types";
import { blanket, shoulderStraps, type Blanket } from "../kit/blanket";
import { jacket, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";
import { wingCaps } from "./wing-caps";

const INK = "#492314";
const JERKIN: Jacket = { ink: INK, hem: 147, wide: [33, 32], buttons: [142] };
const ROLL: Blanket = {
  up: [100, 128],
  left: [138, 126],
  half: 34,
  thick: 8.8,
  ink: INK,
};

/**
 * Halcyra "Skyline Ranger": it sleeps where the view is, so the blanket comes
 * along, and a jerkin that leaves the wings free.
 */
export const HALCYRA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view,
      caps = raisedWingSleeves(
        view,
        wingCaps(view),
        "M118.6 137L118 124Q125.4 121 129 111.6",
      );
    return {
      ...caps,
      body: {
        ...(dir === "left" && { under: (k) => blanket(k, dir, ROLL) }),
        over: (k) =>
          jacket(k, dir, JERKIN) +
          shoulderStraps(dir, INK) +
          neckerchief(k, dir, INK),
      },
      // Its wings lie over its back, and the roll over them.
      ...(dir === "up" && {
        wings: {
          over: (k) => caps.wings!.over!(k) + blanket(k, dir, ROLL),
        },
      }),
    };
  },
};
