/**
 * How a champion's feet and tail meet the floor it stands on, which is seen
 * from above (docs/figures-on-ground.md): from the side its far sole ends a
 * little higher in the picture than its near one, and its tail comes down
 * between the two. The last thing a pose does, whatever moved the body.
 */
import type { CharacterId } from "@arena/shared";
import { isLateral, redesignOf } from "../champion-redesign/registry";
import type { Facing } from "./controller";
import { SEAT_GROUND } from "./champion-sits";
import { UNDERSIDES } from "./tail-undersides.data";

type Point = readonly [x: number, y: number];
/** A view a tail is measured in: the right one is the left one's mirror. */
export type UndersideView = Exclude<Facing, "right">;
type Views = Partial<Record<UndersideView, readonly Point[]>>;
/** Look (a champion, and its textures' skin suffix) → view → the points of
 *  its tail's outline that can be its lowest, rig units from its joint, as
 *  seen; none where it has no tail. A skin has only the views its tail is
 *  another one in than its champion's own. */
export type Undersides = Record<string, Views>;
/** The underside of a look's tail as it faces. */
export function undersideOf(id: CharacterId, suffix: string, dir: Facing) {
  const view = dir === "right" ? "left" : dir;
  return UNDERSIDES[id + suffix]?.[view] ?? UNDERSIDES[id]?.[view] ?? [];
}

/** Where the soles are under a standing body's middle (rig units). */
export const SOLES = 23.5;
/** How much higher the far sole ends, from the side (rig units). */
export const FAR_SOLE = 2;
/** How far over the near sole's line a tail lies. It grows behind the body: in
 *  front view it is further off than the feet, from behind nearer to us, and
 *  there level with them (never under: owner, 31 Dec). */
const TAIL_LINE: Record<Facing, number> = {
  left: FAR_SOLE / 2,
  right: FAR_SOLE / 2,
  down: FAR_SOLE / 2,
  up: 0.2,
};
/** The same from the side once it sits: its far sole is less far up. */
const SEATED_LINE = 0.4;
/** Those whose tail lies on the floor. Any other's is held up, and is only
 *  kept from going under. */
const LIES: ReadonlySet<CharacterId> = new Set<CharacterId>([
  "voltkit",
  "cindrake",
  "tidefin",
  "terradon",
  "coilemur",
  "pyranda",
  "pangrove",
]);
/** Those whose tail lies there as well once they sit: Auralynx's only hangs
 *  while it floats. */
const LIES_SEATED: ReadonlySet<CharacterId> = new Set<CharacterId>([
  "auralynx",
]);
/** It comes down to the floor by turning on its joint, so that stays on the
 *  body, and then with its joint, which the body hides: how far at most
 *  (radians, rig units). From behind the joint is in sight: it stays. */
const COMES_DOWN = {
  seen: { turns: 0.12, slides: 0 },
  hidden: { turns: 0.2, slides: 1 },
} as const;

/** How much further into the body a short tail's joint goes while it lies, from
 *  the side (rig units): Terradon's blunt root came out under its shell as the
 *  near leg swung off it. */
const TUCKS: Partial<Record<CharacterId, number>> = { terradon: 3 };

/** One whose end would hide behind the body or its wings as it comes up
 *  (Redesign.tailLift: the flame on Cindrake's) never turns in to the body: it
 *  comes up with its joint instead. A short one, whose end is `near` its joint
 *  (rig units), leans out at least so far as well (radians), and its joint
 *  goes so much to the side for each unit up, to a point. (From behind it is
 *  in front of all that.) */
const KEEPS_CLEAR = { near: 30, leans: 0.08, aside: 2, most: 6 } as const;
/** How little a tail may turn down to the floor, and how far aside its joint
 *  may go as it comes up. */
function clearance(id: CharacterId, dir: Facing, points: readonly Point[]) {
  if (dir === "up" || !redesignOf(id)?.tailLift)
    return { least: -Infinity, furthest: 0 };
  const isNear = points.every(([x]) => Math.abs(x) < KEEPS_CLEAR.near);
  return isNear
    ? { least: KEEPS_CLEAR.leans, furthest: KEEPS_CLEAR.most }
    : { least: 0, furthest: 0 };
}

/** A body's place over its floor. */
export interface Stance {
  id: CharacterId;
  /** Its textures' skin suffix. */
  suffix: string;
  dir: Facing;
  /** Where the floor is under its middle, in its own units, and its turn. */
  floor: number;
  turn: number;
  /** How much its ground counts: 0 for one in the air or fallen over. */
  stands: number;
  /** How far down it is on its seat, 0–1. */
  seated: number;
}
/** Where the floor is under a body's middle, standing or so far `seated`. */
export const floorUnder = (seated: number) =>
  SOLES + (SEAT_GROUND - SOLES) * seated;
export interface Picture {
  x: number;
  y: number;
  rotation: number;
}

/** The point of a tail that is lowest, turned by `turn`: how low under its
 *  joint, and how much lower a turn of 1 more would have it. */
function lowest(points: readonly Point[], turn: number) {
  const sin = Math.sin(turn),
    cos = Math.cos(turn);
  let low = -Infinity,
    turns = 0;
  for (const [x, y] of points) {
    const at = x * sin + y * cos;
    if (at > low) [low, turns] = [at, x * cos - y * sin];
  }
  return { low, turns };
}
/** A point nearer its joint than this (rig units) hardly comes lower by a
 *  turn: it turns on until one further out does. */
const LEVER = 4;
/** How far to turn a tail from `turn` to have it reach `wanted` under its
 *  joint: as far as it goes. */
function reach(
  points: readonly Point[],
  turn: number,
  wanted: number,
  most: number,
) {
  const side = points.reduce((sum, [x]) => sum + x, 0) < 0 ? -1 : 1;
  let by = 0;
  for (let i = 0; i < 4; i++) {
    const { low, turns } = lowest(points, turn + by);
    by += ((wanted - low) * side) / Math.max(LEVER, turns * side);
    by = Math.max(-most, Math.min(most, by));
  }
  return by;
}

/** How high it jumps (rig units) to have let go of the ground. */
const LETS_GO = 6;
/** How much the ground still counts for one `lifted` off it (rig units). */
export const groundHolds = (lifted: number) =>
  Math.max(0, 1 - lifted / LETS_GO);

/** Sets a tail on the floor, or keeps it from going under: how far that turned
 *  it, radians. */
export function layTail(tail: Picture, stance: Stance): number {
  const { id, suffix, dir, floor, turn, stands, seated } = stance,
    points = undersideOf(id, suffix, dir);
  if (!points.length || !stands) return 0;
  // The right view is the left one turned over, and so is each turn in it.
  const way = dir === "right" ? -1 : 1;
  if (isLateral(dir)) tail.x -= (TUCKS[id] ?? 0) * way * stands;
  // (Its soles come up a little as it turns about its middle.)
  const over =
      TAIL_LINE[dir] +
      (isLateral(dir) ? SEATED_LINE - TAIL_LINE[dir] : 0) * seated,
    line = (floor - over) * Math.cos(turn),
    joint = tail.x * Math.sin(turn) + tail.y * Math.cos(turn),
    lies = LIES.has(id) ? 1 : LIES_SEATED.has(id) ? seated : 0,
    { least, furthest } = clearance(id, dir, points),
    most = COMES_DOWN[dir === "up" ? "seen" : "hidden"];
  const from = tail.rotation;
  let to = from * way;
  // Its own sway goes on, about the turn that has it on the floor.
  if (lies) {
    const by = reach(points, turn * way, line - joint, most.turns),
      // (A seat is nearer the floor than feet: turning up from it took the end
      // in behind the head. From the front the joint comes up instead.)
      turnsIn = dir === "down" ? 1 - seated : 1;
    to += Math.max(least, by < 0 ? by * turnsIn : by) * stands * lies;
  }
  tail.rotation = to * way;
  const short = line - joint - lowest(points, to + turn * way).low,
    up = Math.max(0, -short),
    out = Math.min(furthest, up * KEEPS_CLEAR.aside) * way;
  tail.x += out * stands;
  // (Aside on a leaning body is a little up or down as well.)
  tail.y +=
    (Math.min(most.slides * lies, short) - out * Math.sin(turn)) * stands;
  return tail.rotation - from;
}
