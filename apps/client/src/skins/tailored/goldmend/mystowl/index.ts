import type { TailoredCostume } from "../../types";
import { goldCollar, heartOf, mantle } from "../../vestment/mantle";
import { pleatedRobe, silkPanel } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { group } from "../../../../champion-redesign/kit";
import { headgear } from "./head";
import { seeingOrb } from "./orb";
import { moon, NIGHT, PEARL, spark, WARE } from "./ware";
import { wings } from "./wings";

/**
 * Mystowl "Oracle Porcelain": an oracle of the night sky in white ware and
 * gold. A pearl robe under a mantle of petals, a hood of night silk with the
 * moon's phases down its back, and the Seeing Orb in its armillary.
 *
 * - Stage I: the vestment, the hood and its crescent, the orb in one ring.
 * - Stage II: its halo, a second row of petals, longer feathers, a second ring.
 * - Stage III: a moon on the halo, great wings, a third ring.
 */
export const ORACLE_PORCELAIN: TailoredCostume = {
  whole: true,
  dress(view) {
    const { dir, stage } = view,
      back = dir === "up";
    return {
      ...headgear(view),
      wings: wings(view),
      body: {
        over: (k) =>
          pleatedRobe(k, dir, PEARL, WARE.glaze) +
          silkPanel(
            k,
            dir,
            NIGHT,
            back
              ? group(moon(9, 0.25), "translate(0 1)") +
                  spark(-11, -10, 3) +
                  spark(11, -10, 3)
              : "",
          ),
      },
      ...(!back && {
        shoulder: {
          over: (k) => mantle(k, view, WARE) + seeingOrb(k, view),
        },
      }),
      scarf: {
        over: (k) =>
          (back ? mantle(k, view, WARE) : "") +
          goldCollar(k, dir, WARE) +
          (back ? "" : stone(k, "heart", WARE, heartOf(dir), 4 + stage * 0.4)),
      },
    };
  },
};
