/** Voltkit's leap in the dark, from behind the box up to the pole. One figure
 *  goes all of the way: its eyes and the bead at its tail are where it is. His
 *  neck leads; he turns over as he rises, and his feet come round to the wood. */
import type { Point } from "../../engine/arms";
import type { Placed } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { glide, swings } from "../../engine/time";
import { neckOfHanging, type Cling } from "../../props/cling";
import { BEATS } from "./first-knock";

/** From when to when, in the scene's seconds. */
export const LEAP = { from: BEATS.leaps, to: BEATS.hidden } as const;
export const leaps = (t: number) => t >= LEAP.from && t < LEAP.to;
/** His neck, from between his soles, as he stands, in rig units. */
const NECK: Point = { x: 0, y: -37.8 };
/** How his head leans by itself as he gets there, in radians. */
const LEANS = -0.045;
/** How far of the leap he turns by the end of it, a leap's time: he still
 *  turns as he gets hold, and swings that out. */
const TURNS_ON = -1.05;
const SWING = { speed: 8, dies: 3 } as const;
/** After that: his head, and the tip of his tail, swing past and come to rest;
 *  -1 to 1. */
export const swingsOut = (t: number) =>
  swings(t, LEAP.to, SWING.speed, SWING.dies);
/** How far his head swings, in radians: on as fast as he turned. */
export const HEAD_SWINGS = TURNS_ON / (LEAP.to - LEAP.from) / SWING.speed;

/** One who stands like `from` till then, on the way to where `onto` hangs. */
export function leaping(
  from: Placed,
  onto: Placed & { clings: Cling },
  t: number,
) {
  const k = (t - LEAP.from) / (LEAP.to - LEAP.from),
    size = from.tall / RIG_TALL,
    middle = from.tall / 2,
    end = neckOfHanging(onto, onto.clings),
    start = { x: from.x + NECK.x * size, y: from.y + NECK.y * size },
    // (Off the stump at once, slower as he rises.)
    neck = {
      x: glide(start.x, end.x, k, (end.x - start.x) * 0.7),
      y: glide(start.y, end.y, k, (end.y - start.y) * 2),
    },
    turn = glide(0, end.turn - LEANS, k, 0, TURNS_ON),
    // (A figure turns about its middle: engine/arms.ts, `placeOf`.)
    arm = { x: NECK.x * size, y: NECK.y * size + middle };
  return {
    turn,
    x: neck.x - arm.x * Math.cos(turn) + arm.y * Math.sin(turn),
    y: neck.y + middle - arm.x * Math.sin(turn) - arm.y * Math.cos(turn),
  };
}
