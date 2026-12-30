/** The shadow of a box somebody holds. */
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM } from "../kitchen/surfaces";
import { BOX_SHADOW, type HeldBox } from "./held-box";

/** Right under the box: so far along the picture, whichever wall we look at. */
export const shadowOfBox = (at: Place, { x }: Pick<HeldBox, "x">): InRoom => ({
  ...{ at, shadow: BOX_SHADOW },
  shadowAt: ({ looks }) =>
    looks === "wall"
      ? { ...at, x: at.x + x / CM }
      : { ...at, y: at.y - x / CM },
  ...{ surfaces: () => [], lights: [] },
});
