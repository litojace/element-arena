import {
  PYRANDA_TAIL,
  PYRANDA_TAIL_BEHIND,
} from "../../../../champion-redesign/plush/pyranda";
import { armoredArms } from "../../armor/arms";
import { gorget } from "../../armor/harness";
import { sabaton, tailLames } from "../../armor/limbs";
import { dressedChest } from "../../chest";
import { PYRANDA_ARMS } from "../../folded-arms";
import type { TailoredCostume } from "../../types";
import { armor, pauldrons, REAR_PLATE } from "./armor";
import { back } from "./banners";
import { ASHCLOTH, BASALT, INK } from "./basalt";
import { headgear } from "./helm";
import { torch } from "./torch";

/** Lames of stone from the root of its tail to the bend, the brush free. */
const GUARD = [
  { from: 0, to: 0.15, ease: [1.6, 1.8] },
  { from: 0.12, to: 0.27, ease: [1.6, 1.8] },
  { from: 0.24, to: 0.4, ease: [1.6, 2] },
  { from: 0.37, to: 0.52, ease: [1.6, 2], seam: true },
] as const;
/**
 * Pyranda "Ashen Warlord": the last to leave a mountain that burned out. It
 * wears the crater for a helm, a cliff for a breastplate, and hugs the Last
 * Watchfire so that the coals stay warm.
 *
 * - Stage I: the crater and its black flame, the harness, the mace.
 * - Stage II: columns of basalt on the shoulders, a cape with a burning hem.
 * - Stage III: two war banners on its back, their ends still on fire.
 */
export const ASHEN_WARLORD: TailoredCostume = {
  overTail: REAR_PLATE,
  whole: true,
  headdress: true,
  earThrough: true,
  sidesAlike: true,
  heldOff: true,
  onShoulders: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...armoredArms(view, {
        poses: PYRANDA_ARMS,
        sleeve: { fabric: ASHCLOTH, ink: INK, ease: [1.4, 1.4, 1.2] },
        steel: BASALT,
        weapon: torch(view),
      }),
      ...headgear(view),
      legL: { over: (k) => sabaton(k, "shoe", side ? 88 : 83, BASALT) },
      legR: { over: (k) => sabaton(k, "shoe", side ? 112 : 117, BASALT) },
      tail: {
        over: (k) =>
          tailLames(
            k,
            view.dir,
            {
              own: PYRANDA_TAIL[side ? "side" : "front"],
              behind: PYRANDA_TAIL_BEHIND,
            },
            GUARD,
            BASALT,
          ),
      },
      ...dressedChest(view, {
        garment: armor(view),
        shoulders: pauldrons(view),
        neck: gorget(view, BASALT),
        armsOver: true,
        ...(view.stage > 1 && {
          back: back(view),
          backOn: "wings",
          backTurned: true,
        }),
      }),
    };
  },
};
