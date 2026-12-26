import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import { SUNBARA_ARMS } from "../../folded-arms";
import type { TailoredCostume } from "../../types";
import { armor, pauldrons } from "./armor";
import { back } from "./corona";
import { INK, QUILT, UMBRA } from "./eclipse";
import { headgear } from "./helm";
import { mace } from "./mace";

/**
 * Sunbara "Eclipse Templar": it keeps watch over the sun for the few minutes
 * that it is gone, and is in no hurry about it. The eclipse stands on its helm
 * where the yuzu was; Totality, its mace, has caught another.
 *
 * - Stage I: the helm and its eclipsed sun, barrel plate, the mace.
 * - Stage II: blades round the sun and on the shoulders, a cape.
 * - Stage III: the corona, forged, behind it.
 */
export const ECLIPSE_TEMPLAR: TailoredCostume = {
  whole: true,
  headdress: true,
  onShoulders: true,
  dress(view) {
    const { dir, stage } = view,
      side = dir === "left",
      hung = side ? stage > 1 : stage > 2;
    return {
      ...armoredArms(view, {
        poses: SUNBARA_ARMS,
        sleeve: { fabric: QUILT, ink: INK, ease: [1.4, 1.4, 1.2] },
        steel: UMBRA,
        weapon: mace(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 86 : 79, UMBRA) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 116 : 121, UMBRA) },
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: pauldrons(view),
        neck: gorget(view, UMBRA),
        armsOver: true,
        lower: 3.6,
        ...(hung && { back: back(view), backOn: "wings", backTurned: true }),
      }),
    };
  },
};
