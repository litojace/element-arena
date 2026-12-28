// How an umbrella carries itself: on its crook, which stays where it stands
// however the rest leans; and hooked into the other's by theirs.
import type { TwinIndex, TwinPose } from "../../boss-vector-twins";
import { TWIN_FLOAT, TWINS_SCALE } from "../../boss-vector-twins";
import { clamp } from "../kit/color";
import type { Pt } from "../kit/view";
import { CROOK, HAND, SIZE, type Hold } from "./shape";

/** What only an umbrella's pose has. */
export interface Umbrella {
  hold: Hold;
  /** Buttoned up: it has given up for good. */
  strapped?: boolean;
  /** Its crook reaches out to its right (1) or left (-1), into the other's. */
  hooked?: 1 | -1;
  /** Beaten, but awake to be sorry for itself. */
  sorry?: boolean;
  /** How much of Crackle's puddle is there. */
  puddle: number;
}

const turned = ({ x, y }: Pt, by: number): Pt => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
});
/** From its middle to where its crook rests on the floor (rig units, y down). */
export const footOf = (twin: TwinIndex): Pt => ({
  x: CROOK.x * SIZE * HAND[twin ? "ck" : "fz"],
  y: TWIN_FLOAT,
});
/** Lean about the foot: the rig leans it about its middle. */
export function standOn(q: TwinPose, twin: TwinIndex) {
  const foot = footOf(twin),
    now = turned(foot, q.roll);
  q.dx += foot.x - now.x;
  q.dy += now.y - foot.y;
}

/** The middle of the crook's bend, from its middle, on the side it reaches to. */
const BEND: Pt = { x: CROOK.x * SIZE, y: TWIN_FLOAT - CROOK.y * SIZE };
/** How far apart two bends are when one lies in the other. */
const CAUGHT = 9;
/** Leaning back this much more keeps their cloths apart. */
const BACK = 0.1;
/** How high over the floor the bends are held. */
const HELD = 15;
/** The farthest it leans for it. */
const LEANS = 0.72;
/** Farther apart than this they can't reach (rig units from its floor to the middle). */
const REACH = 66;
/** Nor if the other's floor is this much higher or lower. */
const LEVEL = 30;
/** Hooked into the other, that far off (battle px); false if it is too far. */
export function hookInto(q: TwinPose, u: Umbrella, other: Pt, k = 1) {
  const apart = other.x / TWINS_SCALE;
  const way = apart < 0 ? -1 : 1,
    out = Math.abs(apart) / 2;
  if (out > REACH || Math.abs(other.y) > LEVEL) return false;
  const long = Math.hypot(BEND.x, BEND.y),
    lean = clamp(
      Math.asin(clamp((out + CAUGHT / 2) / long)) -
        Math.atan2(BEND.x, BEND.y) +
        BACK,
      0,
      LEANS,
    ),
    roll = -way * lean,
    bend = turned({ x: way * BEND.x, y: BEND.y }, roll);
  u.hooked = way;
  q.roll += (roll - q.roll) * k;
  q.dx += (way * (out + CAUGHT / 2) - bend.x - q.dx) * k;
  q.dy += (bend.y + HELD - TWIN_FLOAT - q.dy) * k;
  return true;
}
