/** The one stretch of road the day is spent on: numbers that its scenes, from
 *  the morning's step to the next morning, agree on. */
import { HUMP } from "../../props/stump";

/** The road's middle, where feet go, and the camera's height along it. */
export const ROAD_Y = 732;
export const LOOK = 566;
/** The stump's foot, by the road's far edge, and the root in the road. */
export const STUMP = { x: 1722, y: 698 } as const;
export const ROOT_X = STUMP.x + HUMP.x;
/** Mossloth's whole day: before its first step, after it, after its second. */
export const MOSSLOTH_AT = { first: 1346, then: 1370, second: 1394 } as const;
/** Where the box comes down, right behind Mossloth's back. */
export const LANDING = { x: 1248, y: ROAD_Y + 6 } as const;
/** The bend by the stump: the evening's picture, and the night's. */
export const BEND_VIEW = { x: 1562, y: LOOK, zoom: 2.12 } as const;
