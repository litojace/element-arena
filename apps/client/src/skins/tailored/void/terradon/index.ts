import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume, TailoredLayers, TailorView } from "../../types";
import { armor, shoulders } from "./armor";
import { headgear } from "./helm";
import { shell } from "./shell";
import { lastGate } from "./shield";
import { INK, QUILT, STEEL } from "./stone";

/** The arm behind the shield: over it from the front, under it from behind. */
const shieldArm = (view: TailorView): TailoredLayers => {
  const shield = lastGate(view),
    behind = view.dir === "up",
    arms = armoredArms(view, {
      poses: ARM_POSES.terradon,
      sleeve: { fabric: QUILT, ink: INK, ease: [1.4, 1.4, 1.2] },
      steel: STEEL,
      weapon: {
        grip: behind
          ? "translate(140 154) rotate(8)"
          : view.dir === "left"
            ? "translate(70 154) rotate(-10)"
            : "translate(60 154) rotate(-8)",
        held: behind ? shield : () => "",
      },
    });
  const { armL } = arms;
  if (behind || !armL?.under) return arms;
  return {
    ...arms,
    armL: { ...armL, under: undefined, over: (k) => armL.over!(k) + shield(k) },
  };
};

/**
 * Terradon "Obsidian Bulwark": nobody has ever got past it, so it became the
 * wall. A keep for a helm with a ram's horns, bastions on its shoulders, a
 * shell of cut stone with a gate in it, and the Last Gate, a tower shield.
 *
 * - Stage I: the helm, the harness, the walled shell, the shield.
 * - Stage II: a turret at each corner of the wall, more glass on the tower
 *   and the shield.
 * - Stage III: obsidian spires through the wall, glass through the bastions.
 */
export const OBSIDIAN_BULWARK: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left",
      chest = dressedChest(view, {
        garment: armor(view),
        shoulders: shoulders(view),
        neck: gorget(view, STEEL),
      });
    return {
      ...shieldArm(view),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, STEEL) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, STEEL) },
      wings: shell(view),
      ...chest,
      // The mossy stones on its shoulders go with its own body.
      body: { ...chest.body, keep: "" },
      shoulder: { keep: "" },
    };
  },
};
