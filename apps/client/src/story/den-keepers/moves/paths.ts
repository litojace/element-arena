/**
 * The way from one place to another (docs/den-keepers.md, "Reach"), as legs
 * a player can follow with their eyes: along the lane behind whoever rests
 * on it, up a wall where nothing hangs, never through
 * anything and never from nowhere. Pure numbers.
 */
import type { BodyId } from "../who";
import { BODIES } from "../rooms/bodies";
import { WALL_FOOT } from "../rooms/fits";
import { clearAcross, waysUp } from "../rooms/reach";
import type { Slot } from "../rooms/slots";
import { LANE_ROWS, type RoomMap, type Span } from "../rooms/types";
import { ALONG, SPEED, UP, type Way } from "./gaits";

export type Point = readonly [x: number, y: number];
export interface Leg {
  way: Way;
  from: Point;
  to: Point;
  ms: number;
  /** A flight's arc: 1 over the line, less than 0 under it (ride.ts). */
  bow?: number;
}

/** How much larger a body is drawn at the lane's front than at the wall. */
const NEARER = 0.1;
export const sizeAt = (y: number) =>
  1 + NEARER * Math.max(0, Math.min(1, (y - 462) / 38));

/** How far under its place a climber comes in. */
const RISE = 46;
/** A way between two walls without going down: over the bare panelling. */
const PANEL_Y = 402;

const near = (x: number, spans: readonly Span[]) => {
  const at = spans.map(([a, b]) => Math.max(a, Math.min(b, x)));
  return at.sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
};
const far = ([xa, ya]: Point, [xb, yb]: Point) => Math.hypot(xb - xa, yb - ya);

/** Onto a wall, or off it: long enough to see it turn. */
const MOUNT_MS = 480;

export function legOf(id: BodyId, way: Way, from: Point, to: Point): Leg {
  if (way === "mount") return { way, from, to, ms: MOUNT_MS };
  const speed = SPEED[id][way];
  if (!speed) throw new Error(`den keepers: ${id} doesn't ${way}`);
  return { way, from, to, ms: Math.round((far(from, to) / speed) * 1000) };
}

/** The track it walks along: its floor's, or the lane's under a wall or a top. */
export const trackOf = ({ surface }: Slot, room: RoomMap) =>
  (surface.rows ?? room.surfaces.find((s) => s.rows)?.rows ?? LANE_ROWS).track;

/** Along the floor: back to its track, along it, and out to the place. */
function lanePoints(from: Point, to: Point, y: number): Point[] {
  const dx = to[0] - from[0],
    way = Math.sign(dx);
  // Only as far as it turns round: back at once, clear of who is beside it.
  if (Math.abs(dx) < 90)
    return to[1] === y ? [from, [from[0] + dx / 3, y], to] : [from, to];
  const turn = 40;
  return [from, [from[0] + way * turn, y], [to[0] - way * turn, y], to];
}

const onFloor = (s: Slot) => s.surface.kind === "floor";
/** On one top, with nothing standing between: along it, not through it. */
const onOneStretch = (a: Slot, b: Slot) =>
  a.surface.id === b.surface.id &&
  (!a.surface.free ||
    a.surface.free.some(([x0, x1]) =>
      [a, b].every((s) => s.x >= x0 && s.x <= x1),
    ));
const inAir = (s: Slot) => s.surface.kind === "air";

/** Where on the wall it comes up to a slot, and the foot of that way. */
function wayUp(id: BodyId, room: RoomMap, slot: Slot) {
  const ways = waysUp(id, room, slot.surface);
  if (!ways.length)
    throw new Error(`den keepers: ${id} has no way to ${slot.id}`);
  const half = (BODIES[id].flat?.h ?? 0) / 2,
    x = near(slot.x, ways);
  return {
    /** Its middle, just off the floor. */
    foot: [x, WALL_FOOT + 2 - half] as Point,
    floor: [x, WALL_FOOT + 4] as Point,
    /** The first point on the surface itself, under the slot. */
    at: [
      x,
      Math.max(slot.y, Math.min(slot.surface.box[3] - half, 460)),
    ] as Point,
  };
}

/** The points a trip goes through, each with the way it is come to. */
type Stop = readonly [way: Way, at: Point];

function upTo(id: BodyId, room: RoomMap, slot: Slot): Stop[] {
  const way = UP[id]!,
    { foot, at } = wayUp(id, room, slot);
  if (slot.surface.kind === "inside") {
    // Up to the hem, and in under it: a curtain hangs before the wall.
    const hem = room.objects.find((o) => o.id === slot.surface.on)!.box[3],
      half = (BODIES[id].flat?.h ?? 0) / 2;
    return [
      ["mount", foot],
      [way, [foot[0], Math.min(foot[1], hem + half)]],
      ["hide", [slot.x, slot.y]],
    ];
  }
  // From under it, so it arrives head up.
  const under = Math.min(slot.y + RISE, at[1]);
  return [
    ["mount", foot],
    [way, at],
    [way, [slot.x, under]],
    [way, [slot.x, slot.y]],
  ];
}
/** The same way, back down to the lane. */
function downFrom(id: BodyId, room: RoomMap, slot: Slot): Stop[] {
  const up = upTo(id, room, slot).reverse(),
    { floor } = wayUp(id, room, slot);
  return up.map(([way], i): Stop => [way, up[i + 1]?.[1] ?? floor]);
}

/** From one wall to another without going down to the floor, if it is bare. */
function overPanels(
  id: BodyId,
  room: RoomMap,
  from: Slot,
  to: Slot,
): Stop[] | null {
  if (from.surface.kind === "inside" || to.surface.kind === "inside")
    return null;
  const way = UP[id]!,
    a = wayUp(id, room, from),
    b = wayUp(id, room, to),
    half = BODIES[id].flat!.w / 2 + 4;
  if (
    !clearAcross(room, a.at[0], b.at[0], half, PANEL_Y - half, PANEL_Y + half)
  )
    return null;
  return [
    [way, a.at],
    [way, [a.at[0], PANEL_Y]],
    [way, [b.at[0], PANEL_Y]],
    [way, b.at],
    [way, [to.x, to.y]],
  ];
}

export interface TripAsked {
  id: BodyId;
  room: RoomMap;
  from: Slot;
  to: Slot;
  /** The tub itself moves, not its bather's bubble. */
  scoots?: boolean;
  /** Which arc a flier takes. */
  bow?: number;
}

/** The legs of a trip; two in one way and one line become one. */
export function pathTo({ id, room, from, to, scoots, bow }: TripAsked): Leg[] {
  const start: Point = [from.x, from.y],
    end: Point = [to.x, to.y],
    along: Way = scoots ? "scoot" : ALONG[id];
  let stops: Stop[];
  if (inAir(from) && inAir(to)) stops = [["fly", end]];
  else if (onOneStretch(from, to) && !onFloor(from))
    stops = [
      [from.surface.kind === "inside" ? "hide" : (UP[id] ?? "step"), end],
    ];
  else {
    const across =
      UP[id] && !onFloor(from) && !onFloor(to)
        ? overPanels(id, room, from, to)
        : null;
    if (across) stops = across;
    else {
      const footOf = (s: Slot): Point =>
        onFloor(s)
          ? [s.x, s.y]
          : UP[id]
            ? wayUp(id, room, s).floor
            : [s.x, trackOf(s, room)];
      // Down to the lane, along it, and up again.
      const down: Stop[] = onFloor(from)
        ? []
        : UP[id]
          ? downFrom(id, room, from)
          : [["step", footOf(from)]];
      const up: Stop[] = onFloor(to)
        ? []
        : UP[id]
          ? upTo(id, room, to)
          : [["step", end]];
      const lane = lanePoints(
        footOf(from),
        footOf(to),
        trackOf(from, room),
      ).map((p) => [along, p] as Stop);
      stops = [...down, ...lane, ...up];
    }
  }
  const legs: Leg[] = [];
  let at = start;
  for (const [way, point] of stops) {
    if (far(at, point) > 1)
      legs.push({
        ...legOf(id, way, at, point),
        ...(way === "fly" && { bow }),
      });
    // A hair from there already: the last leg ends right on it.
    else if (legs.length) legs[legs.length - 1].to = point;
    else continue;
    at = point;
  }
  return legs;
}
