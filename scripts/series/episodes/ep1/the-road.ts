import { AHEAD_X } from "../../places/brook-ground";
import type { Place } from "../../places/woods-land";

/** The one stretch of road the day is spent on: numbers that its scenes, from
 *  the morning's step to the next morning, agree on. */
/** The road's middle, where feet go, and the camera's height along it. */
export const ROAD_Y = 732;
export const LOOK = 566;
/** The root over the road, from the foot of a big pine further on. */
export const ROOT_X = 2240;
/** Where Voltkit's feet are when a toe goes in under it. */
export const CAUGHT_X = ROOT_X - 20;
/** The stump's foot, by the road's far edge, where the day ends: so far to the
 *  right that no root of it sticks out at Pyranda's other hip as he stands. */
export const STUMP = { x: 1762, y: 690 } as const;
/** Mossloth's whole day: before its first step, after it, after its second. */
export const MOSSLOTH_AT = { first: 1342, then: 1370, second: 1398 } as const;
/** Where slow time meets the box, over Mossloth: its foot. */
export const CAUGHT = { x: MOSSLOTH_AT.then - 26, y: 446 } as const;
/** Where the box comes down, right behind Mossloth's back. */
export const LANDING = { x: 1221, y: ROAD_Y + 6 } as const;
/** Where the day ends: they sleep there, and wake there. (A place of its own,
 *  past the bridge: they do get on.) */
export const CAMPS_PLACE: Place = "farBank";
export const CAMP = {
  voltkit: { x: 1524, y: ROAD_Y - 18 },
  pyranda: { x: 1658, y: ROAD_Y - 14 },
  box: { x: 1590, y: ROAD_Y + 64 },
  bag: { x: 1694, y: ROAD_Y + 44 },
} as const;
/** Where each of them sits the morning after: side by side, both ears of every one to be seen. */
export const SITS = {
  voltkit: { x: 1511, y: CAMP.voltkit.y },
  pyranda: { x: 1682, y: CAMP.pyranda.y },
  mossloth: { x: MOSSLOTH_AT.second - 60, y: ROAD_Y },
} as const;
/** The evening's picture, on the bridge (places/brook-ground.ts). */
export const BRIDGE_VIEW = { x: AHEAD_X, y: 560, zoom: 1.76 } as const;
/** And a little further on, with them. */
export const BRIDGE_ON = { ...BRIDGE_VIEW, x: AHEAD_X + 32 } as const;
/** The box alone and its number: the night ends on it, and the morning begins
 *  on it, so that what has changed is all that has: high enough in the picture
 *  that nobody behind it shows half a face. */
export const BOX_ALONE = {
  x: CAMP.box.x,
  y: CAMP.box.y + 21,
  zoom: 7.4,
} as const;
/** The night's, by the stump. */
export const BEND_VIEW = { x: 1536, y: 651, zoom: 2.1 } as const;
