import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dressedChest } from "../../chest";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { vestedArms } from "../../vestment/arms";
import { slipper } from "../../vestment/slipper";
import { headgear } from "./chart";
import { back } from "./comet";
import { smallHours } from "./mortar";
import { collar, robe, stole } from "./robe";
import { DUSK, INK, MITT, MOONCLOTH, WARE } from "./ware";

const SLEEVE: SleeveCut = {
  fabric: MOONCLOTH,
  ink: INK,
  ease: [1.8, 2.6, 5],
  cuff: { fabric: DUSK, share: 0.34, line: "#ffdf7e" },
};
/**
 * Astrabun "Starlit Relic": it watches the stars from the moon, and grinds
 * what falls off them. A star chart for a hat, its ears through it, a map of
 * the night for a stole, and Small Hours, a mortar full of stardust. It has no
 * halo: the moon from its brow shines on the dome instead.
 *
 * - Stage I: the chart and its dome, the robe and map, the mortar.
 * - Stage II: planets on the chart, a longer map, more light in the mortar.
 * - Stage III: a comet behind it, and stars on cords from the chart.
 */
export const STARLIT_RELIC: TailoredCostume = {
  whole: true,
  headdress: true,
  heldOff: true,
  dress(view) {
    const side = view.dir === "left";
    return {
      ...vestedArms(view, {
        poses: ARM_POSES.astrabun,
        sleeve: SLEEVE,
        thing: smallHours(view),
        mitt: MITT,
      }),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      ...dressedChest(view, {
        garment: robe(view),
        shoulders: stole(view),
        neck: collar(view),
        ...(view.stage > 2 && { back: back(view), strapped: true }),
      }),
    };
  },
};
