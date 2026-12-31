import type { TailoredCostume } from "../../types";
import { tied } from "../bow";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { butterfly } from "../knots";
import { yukata } from "../yukata";
import { arms, dye } from "./arms";
import { blossom, INK, PRINT } from "./blossom";

const robe = yukata({ dye, ink: INK, fit: ANKLE, printed: hemPrint(PRINT) }),
  bow = tied(butterfly, { up: [100, 137], left: [129, 137] }),
  pin = hairpin(blossom, 0.9);
/** Astrabun "Sakura Mochi Tea": cherry petals, and the rice cake it pounds by its ear. */
export const ASTRABUN: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      body: {
        ...(dir === "left" && { under: bow(dir) }),
        over: (k) => robe(view)(k) + (dir === "up" ? bow(dir)(k) : ""),
      },
      flame: { over: pin(dir) },
      // From the front a tip of its tail showed as a scrap under the mallet's paw.
      ...(dir === "down" && { tail: { keep: "" } }),
    };
  },
};
