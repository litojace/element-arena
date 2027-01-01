import { group } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { hugged } from "../../hugged";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { clasp, poncho, sleeves } from "./poncho";
import { dishedSun, visor } from "./sunlight";

const carried = (x: number, y: number, size: number) => (k: Kit) =>
  slungProp(
    "small-sun",
    group(dishedSun(k), `translate(${x} ${y}) scale(${size})`),
  );
/** In both paws, which lie over the dish from the front. */
const offered = (view: TailorView) =>
  hugged(
    view,
    { down: carried(100, 142, 1), left: carried(72, 142, 0.94) },
    18,
  );

/**
 * Sunbara "Dawn Defender": it keeps the crew warm through the longest night, in
 * a poncho that drinks the light, a small sun always in its paws.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), offered(view)),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => poncho(k, dir) + (dir === "down" ? clasp(100) : ""),
      },
      flame: { keep: "", over: (k) => visor(k, dir) },
    };
  },
};
