/** The spoon at rest on a table or a floor: on the belly of its bowl and the end
 *  of its handle, its open side up (puppet/rest/spoon_lies.py worked it out). */
import { OUTSIDE } from "./spoon-form";
import { seenIn, type SpoonView } from "./spoon-view";

/** Its bowl's end so many degrees higher than its handle's. */
export const LEANS = 3.1;
/** Seen by who looks so many degrees down on it; its bowl to the picture's
 *  right (1) or left (-1). */
export const lyingView = (down: number, to: 1 | -1): SpoonView => ({
  turn: to * (90 - LEANS),
  roll: -to * (90 - down),
});
/** Its grip is so many cm over what it lies on. */
export const GRIP_HIGH = (() => {
  const level = seenIn(lyingView(0, 1));
  return Math.max(...OUTSIDE.spots.flat().map((spot) => level(spot)[1]));
})();
