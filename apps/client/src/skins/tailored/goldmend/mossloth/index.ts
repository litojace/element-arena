import { endingAt } from "../../pair-of-sleeves";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import { SLOTH_ARMS } from "../../sloth-arms";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { goldCollar, mantle } from "../../vestment/mantle";
import { slipper } from "../../vestment/slipper";
import { greatLotus } from "./great-lotus";
import { headgear } from "./lily-pad";
import { fiveMoreMinutes } from "./parasol";
import { robe } from "./robe";
import { INK, LINEN, MITT, WARE, WATER } from "./ware";

/** Wide sleeves that come down over the paw: only its hooks look out. */
const LONG = 0.93,
  POSES = {
    ...SLOTH_ARMS,
    front: endingAt(SLOTH_ARMS.front, LONG),
    side: endingAt(SLOTH_ARMS.side!, LONG),
  };
/** Its sleeves are the longest, so the one that holds is drawn up the most. */
const DRAWN_UP = 0.66;
const SLEEVE: SleeveCut = {
  fabric: LINEN,
  ink: INK,
  ease: [2, 3, 7],
  cuff: { fabric: WATER, share: 0.22, line: "#ffdf7e" },
};
/**
 * Mossloth "Lotus Relic": a pond that got up and went for a walk. A lily pad
 * for a hat with the frog still on it, a robe with water down the front, its
 * garden and the snail kept, and Five More Minutes, a parasol like a bud.
 *
 * - Stage I: the pad and the frog, the robe, the bud shut.
 * - Stage II: its halo, a lotus by the frog, a second row of petals, the bud
 *   half open.
 * - Stage III: the bud open, and behind it the great lotus.
 */
export const LOTUS_RELIC: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: POSES,
        sleeve: SLEEVE,
        thing: fiveMoreMinutes(view),
        mitt: MITT,
        drawnUp: DRAWN_UP,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      ...dressedChest(view, {
        garment: robe(view),
        shoulders: (k) => mantle(k, view, WARE),
        neck: (k) => goldCollar(k, view.dir, WARE),
        // The garden grows over the collar.
        strapped: true,
        ...(view.stage > 2 && { back: greatLotus(view) }),
      }),
    };
  },
};
