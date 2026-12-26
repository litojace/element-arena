import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, shoulders } from "./armor";
import { boiler } from "./boiler";
import { headgear } from "./helm";
import { INK, IRON, OVERALLS } from "./iron";
import { shovel } from "./shovel";

/**
 * Wombolder "Iron Juggernaut": it was slow to start, and now it cannot stop. A
 * steam engine in armor: a funnel and exhaust pipes on its helm, a gauge past
 * the mark on its chest, a plow at its waist, the boiler for a boulder, and
 * Second Helping, a coal shovel.
 *
 * - Stage I: the helm, the harness, the boiler, the shovel.
 * - Stage II: a buffer on each shoulder, a taller funnel, more coal.
 * - Stage III: two driving wheels at its sides, and its smoke behind it.
 */
export const IRON_JUGGERNAUT: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left",
      chest = dressedChest(view, {
        garment: armor(view),
        shoulders: shoulders(view),
        neck: gorget(view, IRON),
        // From behind the boiler is strapped on over the collar.
        ...(view.dir === "up" && { back: boiler(view), ownWings: true }),
      });
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.wombolder,
        sleeve: { fabric: OVERALLS, ink: INK, ease: [1.4, 1.4, 1.2] },
        steel: IRON,
        weapon: shovel(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, IRON) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, IRON) },
      wings: { keep: "", ...(view.dir !== "up" && { over: boiler(view) }) },
      ...chest,
      // Its belt and the pouch on it go with its own body.
      body: { ...chest.body, keep: "" },
    };
  },
};
