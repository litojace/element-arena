/** Shots 7 and 8: Voltkit, its hip against the outside of the stairs' door, walks
 *  it shut. It is never where the leaf goes. */
import type { Place } from "../../ep2/kitchen/lens";
import { leafAt } from "../roof/iron-door";
import { STAIRS, STAIRS_DOOR } from "../roof-map";

/** From the hinge along the leaf, and out from it: half a body and a little
 *  air, in heights. */
const HIP = { along: 0.5, out: 0.31 } as const;
export function hipToTheDoor(open: number): Place {
  const { x, y, along } = leafAt(STAIRS_DOOR, STAIRS.front, open).hung;
  return {
    x: x + along.x * HIP.along + along.y * HIP.out,
    y: y + along.y * HIP.along - along.x * HIP.out,
    up: 0,
  };
}
