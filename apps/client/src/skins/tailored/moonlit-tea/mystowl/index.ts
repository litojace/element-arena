import { line } from "../../../../champion-redesign/kit";
import type { TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { tied } from "../bow";
import { BLEACHED, INDIGO, SHADE } from "../cloth";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { butterfly } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.deep;
const robe = yukata({ dye, ink: INK, fit: ANKLE, printed: hemPrint(PRINT) }),
  bow = tied(butterfly, { up: [100, 137], left: [130, 137] }),
  pin = hairpin(blossom, 0.95);
/** Mystowl "Plum Blossom Tea": the sleeves lie on its wings, a plum twig behind one ear. */
export const MYSTOWL: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      wings: {
        over: wingCaps(dir, {
          cloth: dye,
          ink: INK,
          shade: SHADE,
          edged: (hem) =>
            line(hem, dye.deep, 6.4, 0.6) + line(hem, BLEACHED, 4.6),
        }),
      },
      body: {
        ...(dir === "left" && { under: bow(dir) }),
        over: robe(view),
      },
      ...(dir === "up" && { backpiece: { over: bow(dir) } }),
      flame: { keep: "", over: pin(dir) },
    };
  },
};
