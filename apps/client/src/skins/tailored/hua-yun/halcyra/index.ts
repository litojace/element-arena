import { slungProp } from "../../../modern-designs";
import type { Kit, TailoredCostume } from "../../types";
import { swallowKite } from "../props/swallow-kite";
import { clothes } from "./clothes";
import { wings } from "./wings";

const kite = (shown: Parameters<typeof swallowKite>[1]) => (k: Kit) =>
  slungProp("swallow-kite", swallowKite(k, shown));
/**
 * Halcyra "Fengzheng": a kite flyer of early spring in willow green, a swallow
 * kite on its back and the reel in its left wing.
 */
export const HALCYRA: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...wings(view.dir),
    body: {
      ...(view.dir === "down" && {
        under: kite({ at: [100, 122], size: 1.16 }),
      }),
      over: clothes(view),
    },
    ...(view.dir === "up" && {
      scarf: { over: kite({ at: [100, 122], size: 1 }) },
    }),
    ...(view.dir === "left" && {
      wings: { over: kite({ at: [140, 112], turn: 14, wide: 0.5 }) },
    }),
  }),
};
