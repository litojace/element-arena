import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { headgear } from "./cap";
import { dungarees, kerchief, pads } from "./dungarees";
import { geode } from "./geode";
import { knockKnock } from "./pick";
import { DENIM, INK, MITT, SHIRT, WARE } from "./ware";

/** Sleeves rolled up: there is work to do. */
const SLEEVE: SleeveCut = {
  fabric: SHIRT,
  ink: INK,
  ease: [1.6, 1.8, 2.4],
  cuff: { fabric: DENIM, share: 0.3, line: "#ffdf7e" },
};
/**
 * Wombolder "Bedrock Relic": a miner of one, who carried the best stone of all
 * on its back for years. A cap with a lamp, dungarees, a kerchief, Knock Knock,
 * a gold pick, and its boulder, which turned out to be a geode.
 *
 * - Stage I: the cap, the dungarees, a window in the geode, the pick.
 * - Stage II: its halo, topaz grown through the cap, a rope, a fuller pocket.
 * - Stage III: the great geode, open, a half on each side.
 */
export const BEDROCK_RELIC: TailoredCostume = {
  whole: true,
  headdress: true,
  dress(view) {
    const side = view.dir === "left",
      chest = dressedChest(view, {
        garment: dungarees(view),
        shoulders: pads(view),
        neck: kerchief(view),
        back: geode(view),
        backOn: "wings",
        strapped: true,
      });
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.wombolder,
        sleeve: SLEEVE,
        thing: knockKnock(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      ...chest,
      // The geode for its boulder; its belt goes with its own body.
      wings: { ...chest.wings, keep: "" },
      body: { ...chest.body, keep: "" },
    };
  },
};
