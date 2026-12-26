import { gorget } from "../../armor/harness";
import { dressedChest } from "../../chest";
import { onFins } from "../../fins";
import type { TailoredCostume } from "../../types";
import { armor, finBlades, shoulders } from "./cage";
import { cloak, splinters } from "./cloak";
import { headgear } from "./helm";
import { IRON } from "./ice";

/**
 * Glacelle "Rimebane": winter in armor. Its horns are antlers of black ice,
 * its fins are blades, its body ends in a spear's point; and its heart, caged
 * in the breastplate, has not gone out.
 *
 * - Stage I: the harness, the rimed helm, young antlers.
 * - Stage II: antlers hung with icicles, ice through its shoulders, a frozen
 *   cloak with a ruff of fur.
 * - Stage III: a stag king's antlers as wide as it is tall, a wider cloak,
 *   splinters of ice hanging round it.
 */
export const RIMEBANE: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const chest = dressedChest(view, {
      garment: armor(view),
      shoulders: shoulders(view),
      neck: gorget(view, IRON),
      ...(view.stage > 1 && { back: cloak(view) }),
      backOn: "wings",
    });
    return {
      ...onFins(view, finBlades, { keep: "" }),
      ...headgear(view),
      ...chest,
      wings: { ...chest.wings, ...splinters(view) },
    };
  },
};
