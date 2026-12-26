import { AURALYNX_TAIL } from "../../../../champion-redesign/plush/auralynx";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { lames, sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { armor, pauldrons } from "./armor";
import { back, ghostBlades } from "./gate";
import { halberd } from "./halberd";
import { headgear } from "./helm";
import { INK, IRON, QUILT } from "./iron";

/** Lames on its tail, the dark tip left free. */
const GUARD = [
  { from: 0.3, to: 0.48, ease: [1.6, 2.4], seam: true },
  { from: 0.44, to: 0.62, ease: [1.6, 2.4] },
] as const;
/**
 * Auralynx "Spectral Warden": it keeps the jail where the ghosts are, and they
 * have grown fond of it. A helm built like the jail's lantern with one of them
 * inside, a cell's door for a breastplate, keys at its belt, and the halberd
 * it walks its rounds with.
 *
 * - Stage I: the helm, the harness, the halberd, four ghost blades round it.
 * - Stage II: spikes on the eaves, pauldrons, a shroud, six blades.
 * - Stage III: the gate itself stands behind it; a flame in the helm's ring.
 */
export const SPECTRAL_WARDEN: TailoredCostume = {
  whole: true,
  headdress: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...armoredArms(view, {
        poses: ARM_POSES.auralynx,
        sleeve: { fabric: QUILT, ink: INK, ease: [1.6, 1.6, 1.4] },
        steel: IRON,
        weapon: halberd(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, IRON) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, IRON) },
      tail: { over: (k) => lames(k, "tg", AURALYNX_TAIL, GUARD, IRON) },
      wings: ghostBlades(view),
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: pauldrons(view),
        neck: gorget(view, IRON),
        ...(view.stage > 1 && { back: back(view), backTurned: true }),
      }),
    };
  },
};
