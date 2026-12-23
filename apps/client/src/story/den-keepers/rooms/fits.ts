/**
 * Whether a Keeper can really be on a surface, and if not, why
 * (docs/den-keepers.md, "The room map"). Pure: the maps' own test and the
 * places a Keeper may choose both ask here.
 */
import type { BodyId } from "../who";
import { BODIES } from "./bodies";
import type { Box, RoomMap, RoomObject, Span, Surface } from "./types";

/** Where the wall meets the floor in every den. */
export const WALL_FOOT = 460;
/**
 * How far the painter's eye stands from the wall, in units: what makes the
 * dens' oval rugs round.
 */
const EYE_AWAY = 1300;

/** How deep into the room a point of the floor at `y` is, from the wall. */
export const floorDepth = (eye: number, y: number) =>
  EYE_AWAY * (1 - (WALL_FOOT - eye) / (y - eye));

export const overlap = (a: Box, b: Box) =>
  a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
export const widest = (spans: readonly Span[]) =>
  Math.max(0, ...spans.map(([a, b]) => b - a));

/** A band along the wall (a trim, a beam): the wall itself, to look at. */
export const isBand = (o: RoomObject) =>
  o.box[2] - o.box[0] > (o.layer === "flat" ? 500 : 1200);
/** Things nobody may lie across, whatever they rest on. */
const across = (o: RoomObject) =>
  !isBand(o) && (o.layer === "hung" || o.layer === "flat");

/**
 * How high a top is over the floor, in units at the wall. What stands out
 * from the wall is drawn larger, and lower, than it would be against it.
 */
export function heightOf(room: RoomMap, s: Surface) {
  const o = room.objects.find((o) => o.id === s.on);
  const foot = Math.max(
    WALL_FOOT,
    o?.foot ?? (o?.layer === "floor" ? o.box[3] : WALL_FOOT),
  );
  return Math.round(
    ((foot - s.box[3]) * (WALL_FOOT - room.eye)) / (foot - room.eye),
  );
}

const onWall = (s: Surface) => s.kind === "wall" || s.kind === "glass";
/** Whether one there is round its middle: on a wall, or peeping out. */
export const isSpread = (s: Surface) => onWall(s) || s.kind === "inside";

/** Between a flame and cloth: a hand's width, units. */
const FLAME_CLEAR = 20;
/** Whether one with a flame would be at cloth or paper here. */
function burns(id: BodyId, room: RoomMap, box: Box) {
  const { flame } = BODIES[id];
  if (!flame) return false;
  const x = (box[0] + box[2]) / 2,
    reach = flame.w / 2 + FLAME_CLEAR,
    near: Box = [
      x - reach,
      box[1] - FLAME_CLEAR,
      x + reach,
      box[3] + FLAME_CLEAR,
    ];
  return [
    ...room.objects.filter((o) => o.cloth).map((o) => o.box),
    ...(room.paperWalls ?? []),
  ].some((b) => overlap(b, box) || overlap(b, near));
}

/** How much larger a body is drawn at the lane's front than at the wall. */
const NEARER = 0.1;
export const sizeAt = (y: number) =>
  1 + NEARER * Math.max(0, Math.min(1, (y - 462) / 38));

/**
 * What it covers in the picture with its feet at (x, y); on a wall, with
 * its middle there.
 */
export const bodyBox = (id: BodyId, s: Surface, x: number, y: number) =>
  boxOf(id, isSpread(s), x, y);
/** The same of one spread on a wall, or standing. */
export function boxOf(id: BodyId, spread: boolean, x: number, y: number): Box {
  const { flat } = BODIES[id];
  if (spread && flat)
    return [x - flat.w / 2, y - flat.h / 2, x + flat.w / 2, y + flat.h / 2];
  const w = BODIES[id].w * sizeAt(y),
    h = BODIES[id].h * sizeAt(y);
  return [x - w / 2, y - h, x + w / 2, y];
}

/** The same with its tail, on whichever side: what the screen's edge may not cut. */
export function shownBox(id: BodyId, s: Surface, x: number, y: number): Box {
  const [x0, y0, x1, y1] = bodyBox(id, s, x, y),
    tail = isSpread(s) ? 0 : (BODIES[id].tail ?? 0);
  return [x0 - tail, y0, x1 + tail, y1];
}

/** Why this Keeper can't be on this surface; null when it can. */
export function refusal(id: BodyId, room: RoomMap, s: Surface): string | null {
  const body = BODIES[id];
  if (!body.on.includes(s.kind)) return `not by nature (${s.kind})`;
  const [x0, y0, x1, y1] = s.box;
  if (s.kind === "floor" || s.kind === "top") {
    if (s.depth < body.foot.d)
      return `too shallow: ${s.depth} deep, needs ${body.foot.d}`;
    const gap = widest(s.free ?? [[x0, x1]]);
    if (gap < body.foot.w)
      return `no free place: ${gap} wide, needs ${body.foot.w}`;
    if (s.headroom !== undefined && s.headroom < body.h)
      return `too low: ${s.headroom} over it, needs ${body.h}`;
    const up = s.kind === "top" ? heightOf(room, s) : 0;
    if (up > body.climbs) return `too high: ${up} up, gets to ${body.climbs}`;
    return null;
  }
  // Ink takes the shape of what it is in, or lies flat.
  if (id === "gloomshade") return null;
  if (s.paper) return "too heavy for paper";
  const { w, h } = (onWall(s) && body.flat) || body;
  if (x1 - x0 < w || y1 - y0 < h)
    return `too small: ${x1 - x0} by ${y1 - y0}, needs ${w} by ${h}`;
  return null;
}

/**
 * Why this Keeper can't rest with the middle of its foot at (x, y) on this
 * surface; null when it can. What `refusal` says of the surface as a whole,
 * and that nothing on the wall or hanging before it is lain across.
 */
export function restRefusal(
  id: BodyId,
  room: RoomMap,
  surface: Surface,
  x: number,
  y: number,
  /** It only turns round there, and goes on. */
  passing = false,
): string | null {
  const whole = refusal(id, room, surface);
  if (whole) return whole;
  const { foot } = BODIES[id];
  if (
    surface.free &&
    !surface.free.some(([a, b]) => x - foot.w / 2 >= a && x + foot.w / 2 <= b)
  )
    return `something stands at ${x}`;
  if (surface.rests && !surface.rests.some(([a, b]) => x >= a && x <= b))
    return `it would be in the way at ${x}`;
  const lies = bodyBox(id, surface, x, y);
  // Someone lives there already.
  const first = room.objects.find(
    (o) => o.lives && o.id !== surface.on && overlap(lies, o.box),
  );
  if (first) return `someone is there: ${first.name}`;
  if (!passing && burns(id, room, lies)) return "a flame too near cloth";
  const worn = room.objects.find((o) => o.worn && overlap(lies, o.box));
  if (worn) return `it would seem to wear: ${worn.name}`;
  // On the floor it stands well out from the wall, and in the air it floats
  // out there, in front of what hangs; behind a curtain it is under it.
  if (["floor", "air", "inside"].includes(surface.kind)) return null;
  // Whoever stands on a top before a window looks out of it.
  const before = (o: RoomObject) =>
    surface.kind === "top" && o.offers?.includes("glass");
  // The one in front, where several are.
  const under = [...room.objects]
    .reverse()
    .find(
      (o) =>
        across(o) && o.id !== surface.on && !before(o) && overlap(lies, o.box),
    );
  return under ? `lies across: ${under.name}` : null;
}
