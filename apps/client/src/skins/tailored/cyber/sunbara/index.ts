import { group } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { hugged } from "../../hugged";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { farmShell, farmSleeves } from "./shell";
import { solarHat } from "./solar-hat";
import { wateringCan } from "./watering-can";

const carried = (x: number, y: number) => (k: Kit) =>
  slungProp("watering-can", group(wateringCan(k), `translate(${x} ${y})`));
/** In both paws, which lie over it from the front. */
const offered = (view: TailorView) =>
  hugged(view, { down: carried(100, 138), left: carried(72, 140) }, 16);

/**
 * Sunbara "Solar Mech": it farms sunshine, under a wide hat of solar cells,
 * and never forgets to water the plants.
 */
export const SUNBARA: TailoredCostume = {
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(farmSleeves(view), offered(view)),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => farmShell(k, dir),
      },
      flame: { keep: "", over: (k) => solarHat(k, dir) },
    };
  },
};
