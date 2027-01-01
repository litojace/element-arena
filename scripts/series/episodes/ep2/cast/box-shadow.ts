/** The box's shadow, held or by itself. */
import { airShadow } from "../kitchen/air-shadow";
import type { Lens, Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM } from "../kitchen/surfaces";
import type { HeldBox } from "./held-box";

/** Under it, in cm. */
export const BOX_SHADOW = [84, 74] as const;
/** How a box throws it whose foot is at `foot`: off the ground it is on what
 *  lies below, paler the higher the box is, and goes over the bench's edge. */
export const boxThrows = (foot: Place) => airShadow(foot, BOX_SHADOW);
/** Right under the box: so far along the picture, whichever wall we look at;
 *  `at` is where its holder's feet are, off the ground too. */
export const shadowOfBox = (
  at: Place,
  { x, up }: Pick<HeldBox, "x" | "up">,
): InRoom => {
  // (Its own foot: whoever has it may hop, and the box stay where it is.)
  const own = { ...at, up: at.up + up / CM },
    foot = ({ looks }: Pick<Lens, "looks">): Place =>
      looks === "wall"
        ? { ...own, x: own.x + x / CM }
        : { ...own, y: own.y - x / CM };
  return {
    ...{ at, shadow: BOX_SHADOW, shadowAt: foot },
    throws: (lens) => boxThrows(foot(lens))?.(lens),
    ...{ surfaces: () => [], lights: [] },
  };
};
