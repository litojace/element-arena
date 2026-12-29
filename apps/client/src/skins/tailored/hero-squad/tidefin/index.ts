import { dot, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import type { Drape } from "../../drape";
import { holding } from "../../holding";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { FAR_OUT } from "../props/sticks";
import { sleevesHolding } from "../props/suit";
import { BRASS, CORAL, DEEP, TEAL } from "./cloth";
import { helm } from "./helm";
import { trident } from "./trident";

const INK = FURS.tidefin.ink;
const sleeves = sleevesHolding("tidefin", {
  fabric: TEAL,
  ink: INK,
  ease: [1.8, 2, 2.2],
  cuff: { fabric: CORAL, share: 0.16, line: CORAL.light },
});
/** Its fork clear of the gills at its cheeks. */
const PAST_GILLS: typeof FAR_OUT = {
  ...FAR_OUT,
  down: { ...FAR_OUT.down, top: [2.5, 101.5] },
  up: { ...FAR_OUT.up, top: [197.5, 101.5] },
};
const held = stickInPaw(
  "pearl-trident",
  { fur: FURS.tidefin },
  trident,
  PAST_GILLS,
);
/** Four rows of scales over the chest and shoulders, each row half a scale on. */
const scales = (on: Drape) =>
  [131, 125, 119, 113]
    .map((v, row) => {
      const count = 9;
      return Array.from({ length: count }, (_, i) => {
        const u = -1 + (2 * (i + (row % 2 ? 0.5 : 0))) / (count - 1);
        if (Math.abs(u) > 0.96) return "";
        const { x, y, narrow } = on.spot(u, v),
          w = 6.4 * Math.max(0.4, narrow);
        return path(
          `M${x - w} ${y - 4}Q${x - w * 0.9} ${y + 3} ${x} ${y + 4.4}Q${x + w * 0.9} ${y + 3} ${x + w} ${y - 4}Z`,
          row % 2 ? "#2f97a6" : "#3fb0b8",
          ` stroke="${TEAL.deep}" stroke-width="1.3"`,
        );
      }).join("");
    })
    .join("");
const buckle =
  dot(0, 0, 6.4, 5.8, INK) +
  dot(0, 0, 5, 4.4, BRASS.base) +
  dot(0, 0, 2.6, 2.4, "#ffffff");
const suit = (k: Kit, dir: RedesignView) =>
  seat(k, dir, DEEP) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: TEAL,
    ink: INK,
    sewnOn: (_, on) =>
      scales(on) +
      belt(on, dir, { v: 148, wide: 5.6, leather: CORAL, ink: INK, buckle }),
  }) +
  standCollar(k, dir, { cloth: CORAL, lining: DEEP.base, tall: 9 });

/**
 * Tidefin "Tide Guardian": the watch on the reef, in a teal suit scaled over
 * the shoulders, a finned helm, and a trident with a pearl alight in its fork.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 4, rides: 4 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, DEEP),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => suit(k, dir) },
      flame: { keep: "", over: (k) => helm(k, dir) },
    };
  },
};
