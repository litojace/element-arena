import { dressedChest } from "../../chest";
import type { TailoredCostume } from "../../types";
import { goldCollar, heartOf, mantle } from "../../vestment/mantle";
import { pleatedRobe, silkPanel } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { group } from "../../../../champion-redesign/kit";
import { headgear } from "./head";
import { seeingOrb } from "./orb";
import { spark } from "../../vestment/stars";
import { moon, NIGHT, PEARL, WARE } from "./ware";
import { wings } from "./wings";

/**
 * Mystowl "Oracle Porcelain": an oracle of the night sky in white ware and
 * gold. A pearl robe under a mantle of petals, a hood of night silk with the
 * moon's phases down its back, and the Seeing Orb in its armillary.
 *
 * - Stage I: the robe, the hood and its crescent, the orb in one ring.
 * - Stage II: its halo, a second row of petals, longer feathers, a second ring.
 * - Stage III: a moon on the halo, great wings, a third ring.
 */
export const ORACLE_PORCELAIN: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const { dir, stage } = view,
      back = dir === "up",
      side = dir === "left";
    return {
      ...headgear(view),
      wings: wings(view),
      ...dressedChest(view, {
        garment: (k) =>
          pleatedRobe(k, dir, PEARL, WARE.glaze) +
          silkPanel(k, dir, NIGHT, back ? newMoon : "") +
          // From the front the mantle's points hang behind it.
          (side ? seeingOrb(k, view) : ""),
        shoulders: (k) =>
          mantle(k, view, WARE) + (side ? "" : seeingOrb(k, view)),
        neck: (k) =>
          goldCollar(k, dir, WARE) +
          (back ? "" : stone(k, "heart", WARE, heartOf(dir), 4 + stage * 0.4)),
      }),
    };
  },
};
/** On the back's panel: the thin new moon between two stars. */
const newMoon =
  group(moon(9, 0.25), "translate(0 1)") +
  spark(-11, -10, 3) +
  spark(11, -10, 3);
