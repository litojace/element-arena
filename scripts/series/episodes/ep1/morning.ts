/** The last morning, as both of its scenes have it. */
import { asLayer } from "../../engine/watched-layers";
import { CAMPS_VIEW } from "./box-views";
import type { Rgb } from "../../engine/light";
import type { Placed } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import { SHADES_LIE, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import type { TailPose } from "../../engine/tail-chain";
import { tailOf } from "../../engine/tail-poses";
import { drawSinkingTail } from "../../props/laid-tail";
import { CAMP, SITS } from "./the-road";

export const MORNING: Rgb = [1, 0.98, 0.94];

/** The bag of chestnuts, on the road by the box: there all morning, whoever
 *  stands or sits behind it. */
const BAG: Placed["holds"] = {
  ...{ what: "chestnuts", x: 0, y: 0 },
  rests: { x: CAMP.bag.x + 14, y: CAMP.bag.y + 6 },
};
/** One of them, sitting there. */
export const sitting = (id: keyof typeof SITS): Placed => ({
  id,
  ...SITS[id],
  tall: tallAt(SITS[id].y),
  shadow: true,
  sits: 1,
  ...(id === "pyranda" && { holds: BAG }),
});
export const morningCast = () =>
  (["mossloth", "voltkit", "pyranda"] as const).map(sitting);
/** Pyranda's tail once it sinks: from what, and how far down it is. */
interface Sinking {
  pose: TailPose;
  sinks: number;
}
export const SUNK: Sinking = { pose: tailOf("pyranda", "rests"), sinks: 1 };
/** Under the box, in the evening and in the morning. */
export const boxsShadeAtCamp = (studio: Studio): Thing => ({
  y: SHADES_LIE,
  draw() {
    const { x, y } = CAMP.box;
    studio.boxShadow(x, y, undefined, undefined, CAMPS_VIEW);
  },
});
/** The box's own shadow, and Pyranda's tail once it `sinks`: from then on
 *  the rig's is hidden. */
export const morningThings = (studio: Studio, sinks?: Sinking): Thing[] => [
  boxsShadeAtCamp(studio),
  {
    y: SITS.pyranda.y - 0.1,
    draw: (c) =>
      sinks !== undefined &&
      asLayer(c, { name: "pyranda" }, () =>
        drawSinkingTail(c, studio, sitting("pyranda"), sinks),
      ),
  },
];
