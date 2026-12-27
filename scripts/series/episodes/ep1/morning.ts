/** The last morning, as both of its scenes have it. */
import type { Rgb } from "../../engine/light";
import type { Placed } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import type { Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawSinkingTail } from "../../props/sinking-tail";
import { CAMP, MOSSLOTH_AT, ROAD_Y } from "./the-road";

export const MORNING: Rgb = [1, 0.98, 0.94];
/** Where each of them sits. */
export const SITS = {
  voltkit: CAMP.voltkit,
  pyranda: CAMP.pyranda,
  mossloth: { x: MOSSLOTH_AT.second, y: ROAD_Y },
} as const;

const pyrandaAt = (x: number): Placed => ({
  id: "pyranda",
  x,
  y: SITS.pyranda.y,
  tall: tallAt(SITS.pyranda.y),
  shadow: true,
  holds: {
    ...{ what: "chestnuts", x: 0, y: 0, under: [] },
    rests: { x: CAMP.bag.x, y: CAMP.bag.y - 20 },
  },
});
/** All three; `apart` leaves the two that whisper a little more room. */
export const morningCast = (apart = 0): Placed[] => [
  ...(["mossloth", "voltkit"] as const).map((id) => ({
    id,
    ...SITS[id],
    x: SITS[id].x - (id === "mossloth" ? apart * 2.6 : 0),
    tall: tallAt(SITS[id].y),
    shadow: true,
  })),
  pyrandaAt(SITS.pyranda.x + apart),
];
/** The box's own shadow, and Pyranda's tail once it `sinks`: from then on
 *  the rig's is hidden. */
export const morningThings = (studio: Studio, sinks?: number): Thing[] => [
  {
    y: CAMP.box.y - 0.5,
    draw: () => studio.boxShadow(CAMP.box.x, CAMP.box.y),
  },
  {
    y: SITS.pyranda.y - 0.1,
    draw: (c) =>
      sinks !== undefined &&
      drawSinkingTail(c, studio, pyrandaAt(SITS.pyranda.x), sinks),
  },
];
