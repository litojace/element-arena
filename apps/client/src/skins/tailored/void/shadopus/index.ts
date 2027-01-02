import { gorget } from "../../armor/harness";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { APRON_OVER_TAIL, armor, shoulders } from "./carapace";
import { CHITIN } from "./chitin";
import { headgear } from "./hood";
import { limbs } from "./limbs";
import { onBack } from "./nautilus";

/**
 * Shadopus "Abyss Stalker": the octopus that moved into a crab's shell, as
 * they do, and found that it fit. A hood of sliding bands over its mask, a
 * toothed carapace, jointed plate on every arm, and Long Patience, a harpoon.
 *
 * - Stage I: the hood and its feelers, the carapace, the harpoon.
 * - Stage II: one great claw at its shoulder, thorns at its temples.
 * - Stage III: a nautilus on its back with a light on in every room.
 */
export const ABYSS_STALKER: TailoredCostume = {
  overTail: APRON_OVER_TAIL,
  whole: true,
  headdress: true,
  onShoulders: true,
  dress(view) {
    return {
      ...limbs(view),
      ...headgear(view),
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: shoulders(view),
        neck: gorget(view, CHITIN),
        armsOver: true,
        ...(view.stage > 2 && {
          back: onBack(view),
          backOn: "wings" as const,
          backTurned: true,
        }),
      }),
    };
  },
};
