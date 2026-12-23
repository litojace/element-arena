/**
 * The places in a room a Keeper could rest at (docs/den-keepers.md,
 * "Slots"): every one of them on a real surface it fits, with a way there
 * in sight, and what is within reach from it. Worked out once a room from
 * its map; which of them the stage shows free is sight.ts's.
 */
import type { BodyId } from "../who";
import { BODIES } from "./bodies";
import { bodyBox, overlap, restRefusal, shownBox, WALL_FOOT } from "./fits";
import { reachRefusal } from "./reach";
import type { Box, Offer, RoomMap, Span, Surface } from "./types";

/** What a slot has within reach, and whose it is. */
export interface AtHand {
  offer: Offer;
  /** The object or the surface that offers it. */
  of: string;
  /** Where it is, to turn to. */
  x: number;
}
export interface Slot {
  /** "lane@1480,484": the same place has the same name every time. */
  id: string;
  surface: Surface;
  /** Its feet; on a wall or glass, its middle. */
  x: number;
  y: number;
  box: Box;
  /** With its tail: what the stage has to show whole. */
  shown: Box;
  /** What of it nobody else may be in. */
  takes: Box;
  has: readonly AtHand[];
  /**
   * On a raised top: its feet and the edge under them. With those behind a
   * fighter it would seem to stand on the fighter.
   */
  feet?: Box;
  /** In the air before a thing on the wall, which it hides some of. */
  hides?: boolean;
}

/** Between two places tried on a surface. */
const STEP = { floor: 10, x: 20, y: 18 };
/** Between a body and a thing it can still reach. */
const REACH = 46;

/** How a Keeper at rest looks: whole, flat on a wall, past a curtain, in its bubble. */
export type RestingView = "rest" | "wall" | "peek" | "bubble";
/** `home`: where the place it keeps stands, if it has one (a tub). */
export function restingView(slot: Slot, home?: string): RestingView {
  const { kind } = slot.surface;
  if (kind === "wall" || kind === "glass") return "wall";
  if (kind === "inside") return "peek";
  return home && home !== slot.id ? "bubble" : "rest";
}

const range = (a: number, b: number, step: number) =>
  a > b
    ? []
    : Array.from(
        { length: Math.floor((b - a) / step) + 1 },
        (_, i) => a + i * step,
      );
/** The gap between two boxes, across or up, whichever is more. */
const gap = (a: Box, b: Box) =>
  Math.max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3], 0);

/** One stretch of a floor they live on: past what stands on it is no way. */
const longest = (spans: readonly Span[]) =>
  spans.reduce((best, s) => (s[1] - s[0] > best[1] - best[0] ? s : best));

/** The points of a surface worth trying, for a body this wide and tall. */
function points(id: BodyId, s: Surface): [number, number][] {
  const [x0, y0, x1, y1] = s.box;
  if (s.rows) {
    const { rest } = s.rows;
    const [a, b] = longest(s.free ?? [[x0, x1]]);
    return range(x0, x1, STEP.floor)
      .filter((x) => x > a && x < b)
      .map((x) => [x, rest]);
  }
  if (s.kind === "top") return range(x0, x1, 10).map((x) => [x, y1]);
  // As far in from each side as its own picture reaches.
  const b = bodyBox(id, s, 0, 0);
  const xs = range(x0 - b[0], x1 - b[2], STEP.x),
    ys = range(y0 - b[1], y1 - b[3], STEP.y);
  return ys.flatMap((y) => xs.map((x): [number, number] => [x, y]));
}

/** So much of someone on a top may be behind a head on the floor before it. */
export const BEHIND_A_HEAD = 26;
const takenBy = ({ kind }: Surface, box: Box): Box =>
  kind === "top" ? [box[0], box[1], box[2], box[3] - BEHIND_A_HEAD] : box;

/** Of the feet, and of the edge they stand on, units. */
const FEET = { up: 8, edge: 22 };
const feetOf = (id: BodyId, { kind }: Surface, x: number, y: number) => {
  if (kind !== "top" || y >= WALL_FOOT) return undefined;
  const half = BODIES[id].foot.w / 2;
  return [x - half, y - FEET.up, x + half, y + FEET.edge] as const;
};

/** What someone at `box` on `s` has within reach. */
function atHand(room: RoomMap, s: Surface, box: Box, x: number): AtHand[] {
  const middle = (b: Box) => (b[0] + b[2]) / 2;
  const own = [s, ...(s.rows ? patches(room, x, s.rows.rest) : [])].flatMap(
    (p) =>
      (p.offers ?? []).map((offer) => ({ offer, of: p.id, x: middle(p.box) })),
  );
  const near = room.objects
    .filter((o) => o.offers && (o.id === s.on || gap(box, o.box) <= REACH))
    .flatMap((o) =>
      o.offers!.map((offer) => ({ offer, of: o.id, x: middle(o.box) })),
    );
  return [...own, ...near];
}
/** A pane or a view is there to look out of; anything else is seen better bare. */
const hidesOne = (room: RoomMap, { before }: Surface, box: Box) =>
  room.objects.some(
    (o) =>
      before?.includes(o.id) &&
      !o.offers?.some((offer) => offer === "glass" || offer === "view") &&
      overlap(o.box, box),
  );
/** Parts of a floor with something of their own: the sun on the floor. */
const patches = (room: RoomMap, x: number, y: number) =>
  room.surfaces.filter(
    (s) =>
      s.kind === "floor" &&
      !s.rows &&
      s.box[1] <= y &&
      s.box[3] >= y &&
      x > s.box[0] &&
      x < s.box[2],
  );

/** From a peeking face's middle to where it sits. */
const PEEK_SITS = 32;
/**
 * Someone out past a curtain's edge, half of it in sight (moves/paths.ts):
 * sitting on the sill. Higher up nothing would hold it.
 */
function peeks(room: RoomMap, s: Surface): [number, number][] {
  const edge = room.objects.find((o) => o.id === s.on)?.edge;
  if (!edge) return [];
  return edge.points
    .filter(([, y]) => Math.abs(y + PEEK_SITS - s.box[3]) < 4)
    .map(([x, y]) => [x, y]);
}

/** Past what stands on the lane, in front of it: a floor with no way up. */
export const isFront = ({ surface }: Slot) =>
  surface.rows !== undefined && surface.id !== "lane";
/** Those it gets to from `at`: whoever lives on one floor stays on it. */
export const fromThere = (slots: readonly Slot[], at: Slot) =>
  slots.filter((s) =>
    isFront(at) ? s.surface.id === at.surface.id : !isFront(s),
  );

/**
 * Every place on its floor's track, `step` apart, as one walking past those
 * who rest there stands; nobody turns or sits before a neighbour.
 */
export function onTrackOf(
  id: BodyId,
  room: RoomMap,
  surface: Surface,
  step: number,
): Slot[] {
  const { rows, box, free } = surface;
  if (!rows) return [];
  const [a, b] = longest(free ?? [[box[0], box[2]]]),
    half = BODIES[id].foot.w / 2,
    y = rows.track;
  return range(Math.ceil((a + half) / step) * step, b - half, step)
    .map((x) => ({ x, box: bodyBox(id, surface, x, y) }))
    .filter((p) => !room.objects.some((o) => o.lives && overlap(o.box, p.box)))
    .map(({ x, box }) => ({
      id: `track@${x}`,
      surface,
      x,
      y,
      box,
      shown: shownBox(id, surface, x, y),
      takes: box,
      has: [],
    }));
}

/** Every place in `room` this Keeper could rest at, or only turn round at. */
export function slotsOf(id: BodyId, room: RoomMap, passing = false): Slot[] {
  return room.surfaces
    .filter((s) => s.kind !== "floor" || s.rows)
    .filter((s) => reachRefusal(id, room, s) === null)
    .flatMap((surface) =>
      (surface.kind === "inside" ? peeks(room, surface) : points(id, surface))
        .filter(
          ([x, y]) => restRefusal(id, room, surface, x, y, passing) === null,
        )
        .map(([x, y]) => {
          const box = bodyBox(id, surface, x, y);
          return {
            id: `${surface.id}@${Math.round(x)},${Math.round(y)}`,
            surface,
            x,
            y,
            box,
            shown: shownBox(id, surface, x, y),
            takes: takenBy(surface, box),
            has: atHand(room, surface, box, x),
            feet: feetOf(id, surface, x, y),
            hides: hidesOne(room, surface, box),
          };
        }),
    );
}
