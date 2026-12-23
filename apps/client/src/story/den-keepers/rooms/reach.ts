/**
 * Whether there is a way to a place that the player can see
 * (docs/den-keepers.md, "Reach"). Everyone comes from the floor lane: a
 * walker over the lane and up a low step, the ink straight up what is over
 * it, a flier through the air. Crossing a trim is fine; crossing a picture,
 * a clock, a curtain or a neighbour is not.
 */
import type { BodyId } from "../who";
import { BODIES } from "./bodies";
import { isBand, overlap, refusal, WALL_FOOT } from "./fits";
import type { Box, RoomMap, RoomObject, Span, Surface } from "./types";

/** The spans `from` leaves once `holes` are cut out, those at least `wide`. */
export function without(
  from: readonly Span[],
  holes: readonly Span[],
  wide = 0,
): Span[] {
  let left = [...from];
  for (const [a, b] of holes)
    left = left.flatMap(([x0, x1]): Span[] =>
      b <= x0 || a >= x1
        ? [[x0, x1]]
        : [
            [x0, a],
            [b, x1],
          ],
    );
  return left.filter(([x0, x1]) => x1 > x0 && x1 - x0 >= wide);
}

const holds = (a: Box, b: Box) =>
  a[0] <= b[0] && a[1] <= b[1] && a[2] >= b[2] && a[3] >= b[3];
/**
 * What stands in the way of someone on the wall in `way`, bound for the
 * object `on`: not that object, nor what it is a part of.
 */
const blocks = (room: RoomMap, on: RoomObject | undefined, way: Box) =>
  room.objects.filter(
    (o) =>
      !(on && holds(o.box, on.box)) &&
      o.layer !== "far" &&
      !isBand(o) &&
      overlap(way, o.box),
  );

/** The part of an object a climber can't cross: all, but for the clear stretches of its top. */
function holesOf(room: RoomMap, o: RoomObject): Span[] {
  const top = room.surfaces.find((s) => s.kind === "top" && s.on === o.id);
  return without([[o.box[0], o.box[2]]], top?.free ?? []);
}

/** How wide a Keeper is on its way up. */
const breadth = (id: BodyId) => {
  const { flat, foot } = BODIES[id];
  // Ink runs up as a stream, half as wide as its stain.
  return id === "gloomshade" ? foot.w / 2 : (flat ?? foot).w;
};

/**
 * Where, along the wall's foot, this Keeper can start up to `surface` and
 * get there in sight: the stretches its middle may be at. Empty: no way.
 */
export function waysUp(id: BodyId, room: RoomMap, surface: Surface): Span[] {
  const on = room.objects.find((o) => o.id === surface.on),
    [x0, , x1, y1] = surface.box,
    // Behind a curtain it is out of sight from the cloth's hem up.
    end = surface.kind === "inside" && on ? Math.max(y1, on.box[3]) : y1,
    half = breadth(id) / 2;
  const holes =
    end >= WALL_FOOT
      ? []
      : blocks(room, on, [x0, end, x1, WALL_FOOT]).flatMap((o) =>
          holesOf(room, o),
        );
  return without(surface.free ?? [[x0, x1]], holes, half * 2).map(
    ([a, b]): Span => [a + half, b - half],
  );
}

/** Whether the wall between two ways up is clear along `y0` to `y1`: a way across. */
export const clearAcross = (
  room: RoomMap,
  xa: number,
  xb: number,
  half: number,
  y0: number,
  y1: number,
) =>
  !blocks(room, undefined, [
    Math.min(xa, xb) - half,
    y0,
    Math.max(xa, xb) + half,
    y1,
  ]).length;

/** Why this Keeper never gets to this surface; null when it can. */
export function reachRefusal(
  id: BodyId,
  room: RoomMap,
  surface: Surface,
): string | null {
  const whole = refusal(id, room, surface);
  if (whole || surface.kind === "floor" || surface.kind === "air") return whole;
  // It runs up a wall as a stain: there must be so much wall under it.
  const { flat } = BODIES[id];
  if (surface.kind === "top" && flat && surface.box[3] > WALL_FOOT - flat.h / 2)
    return "too low to run up to";
  return waysUp(id, room, surface).length ? null : "no way there in sight";
}
