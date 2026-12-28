// How an umbrella carries itself: on its crook, which stays where it stands
// however the rest leans; and hooked into the other's by theirs.
import type { TwinIndex, TwinPose } from "../../boss-vector-twins";
import { TWIN_FLOAT, TWINS_SCALE } from "../../boss-vector-twins";
import { clamp } from "../kit/color";
import { vec, type Pt } from "../kit/view";
import {
  CROOK,
  CROWN,
  FRONT,
  HAND,
  onRig,
  ROD,
  SIZE,
  type Hold,
} from "./shape";

/** What only an umbrella's pose has. */
export interface Umbrella {
  hold: Hold;
  /** Buttoned up: it has given up for good. */
  strapped?: boolean;
  /** Its crook reaches out to its right (1) or left (-1), for the rope or the other's crook. */
  hooked?: 1 | -1;
  /** Beaten, but awake to be sorry for itself. */
  sorry?: boolean;
  /** How much of Crackle's puddle is there. */
  puddle: number;
  /** How far off the floor its own hop has it (rig units). */
  hop: number;
  /** How hard its wires shake. */
  quiver: number;
  /** How charged the puddle is. */
  charged: number;
  /** How far it has turned into a dart, tip first. */
  dart: number;
  /** Its light may swell and fade: at every graphics level, not under Reduce motion. */
  pulses: boolean;
  /** Seconds since it shook its drops off. */
  splash: number;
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
/** Where that is now, from its middle: on the side it reaches to, or as it is turned. */
export const crookOf = (
  twin: TwinIndex,
  { umbrella }: TwinPose,
  yaw: number,
): Pt => ({
  x: BEND.x * (umbrella?.hooked ?? HAND[twin ? "ck" : "fz"] * Math.cos(yaw)),
  y: BEND.y,
});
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
/** From its middle up to its rod's tip (rig units). */
const TALL = (["fz", "ck"] as const).map(
  (pre) => -onRig(FRONT.at(vec(0, CROWN[pre] + ROD, 0))).y,
);
const reaches = ({ x, y }: Pt) =>
  Math.abs(x) / TWINS_SCALE / 2 <= REACH && Math.abs(y) <= LEVEL;
/** How far into holding on its crook has come round to the other. */
const TURNS = 0.3;
/** Too far to hook, it leans its tip in at most this much, and this much is left between the tips for their current to jump (rig units). */
const INWARD = 0.3,
  BETWEEN = 108;
/** Its tip towards the other's, for the current to jump to. */
export function leanIn(
  q: TwinPose,
  u: Umbrella,
  twin: TwinIndex,
  partner: Pt,
  k: number,
) {
  if (reaches(partner)) return;
  if (k > TURNS) u.hooked = partner.x < 0 ? -1 : 1;
  const apart = partner.x / TWINS_SCALE,
    tall = TWIN_FLOAT + TALL[twin],
    lean = Math.asin(
      clamp((Math.abs(apart) - BETWEEN) / 2 / tall, 0, Math.sin(INWARD)),
    );
  q.roll += (Math.sign(apart) * lean - q.roll) * k;
}
/** Hooked into the other, that far off (battle px); false if it is too far. */
export function hookInto(q: TwinPose, u: Umbrella, other: Pt, k = 1) {
  const apart = other.x / TWINS_SCALE;
  const way = apart < 0 ? -1 : 1,
    out = Math.abs(apart) / 2;
  if (!reaches(other)) return false;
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
