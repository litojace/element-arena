/** The last morning, as both of its scenes have it. */
import { CAMPS_VIEW } from "./box-views";
import type { Rgb } from "../../engine/light";
import type { Placed } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import type { Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawSinkingTail } from "../../props/laid-tail";
import { CAMP, MOSSLOTH_AT, ROAD_Y } from "./the-road";

export const MORNING: Rgb = [1, 0.98, 0.94];
/** Where each of them sits: side by side, both ears of every one to be seen. */
export const SITS = {
  voltkit: { x: 1511, y: CAMP.voltkit.y },
  pyranda: { x: 1682, y: CAMP.pyranda.y },
  mossloth: { x: MOSSLOTH_AT.second - 44, y: ROAD_Y },
} as const;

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
/** The box's own shadow, and Pyranda's tail once it `sinks`: from then on
 *  the rig's is hidden. */
export const morningThings = (studio: Studio, sinks?: number): Thing[] => [
  {
    y: CAMP.box.y - 0.5,
    draw: () =>
      studio.boxShadow(
        CAMP.box.x,
        CAMP.box.y,
        undefined,
        undefined,
        CAMPS_VIEW,
      ),
  },
  {
    y: SITS.pyranda.y - 0.1,
    draw: (c) =>
      sinks !== undefined &&
      drawSinkingTail(c, studio, sitting("pyranda"), sinks),
  },
];
