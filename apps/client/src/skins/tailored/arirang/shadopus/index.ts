import { slungProp } from "../../../modern-designs";
import type { TailoredCostume } from "../../types";
import { bottari } from "../props/bottari";
import { arms } from "./arms";
import { INDIGO } from "./cloth";
import { dress } from "./coat";
import { hat } from "./hat";

/**
 * Shadopus "Amhaengeosa": the king's secret inspector on the road as a poor
 * scholar, in a patched coat and a frayed hat, the bronze token in one arm.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [157, 163] },
  ownRight: true,
  dress: (view) => ({
    ...arms(view),
    body: {
      ...(view.dir === "left" && {
        under: (k) =>
          slungProp(
            "bottari",
            bottari(k, {
              at: [131, 132],
              size: 0.92,
              wide: 0.8,
              cloth: INDIGO,
            }),
          ),
      }),
      over: (k) =>
        dress(view)(k) +
        (view.dir === "up"
          ? slungProp(
              "bottari",
              bottari(k, { at: [103, 134], size: 0.92, cloth: INDIGO }),
            )
          : ""),
    },
    head: { over: hat(view.dir) },
  }),
};
