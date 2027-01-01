/**
 * The pond as its animals know it: where its edge is, who stands at it, and
 * the fishing line they all keep clear of.
 */
import { PLAZA_DOCK } from "../../../../../packages/shared/src/plaza";
import { fishingLineZone } from "../plaza-fishing";
import { POND } from "../plaza-scene-layout";
import type { Pt } from "../plaza-scene-types";
import { gap, nearestOf } from "./round-them";

/** The fishing line's run: rod tip to bobber. */
export const LINE_ZONE = fishingLineZone();

/** Somebody this far from the water is at its edge (px). */
const AT_EDGE = 62;
/** Where round the pond a spot is (radians). */
const angleOf = (p: Pt) =>
  Math.atan2((p.y - POND.y) / POND.ry, (p.x - POND.x) / POND.rx);
const rim = (a: number, inset: number): Pt => ({
  x: POND.x + Math.cos(a) * (POND.rx - inset),
  y: POND.y + Math.sin(a) * (POND.ry - inset),
});
/** On the dock, where the anglers stand: nobody swims up to their line. */
const onDock = (p: Pt) =>
  p.x > PLAZA_DOCK.x0 - 20 &&
  p.x < PLAZA_DOCK.x1 + 20 &&
  p.y > PLAZA_DOCK.y0 - 20 &&
  p.y < PLAZA_DOCK.y1 + 20;

/** They stand at the water's edge, off the dock. */
export function atEdge(p: Pt) {
  const e = rim(angleOf(p), 0);
  return Math.hypot(p.x - e.x, p.y - e.y) < AT_EDGE && !onDock(p);
}
/** On the water before somebody at the edge: `side` px along it, `inset` px
 *  in from it. */
export function before(p: Pt, side: number, inset: number): Pt {
  const a = angleOf(p),
    // How far a radian goes along the edge, here.
    along = Math.hypot(Math.sin(a) * POND.rx, Math.cos(a) * POND.ry);
  return rim(a + side / along, inset);
}
/** The near side of the pond: who stands there hides the water behind them. */
export const nearSide = (p: Pt) => Math.sin(angleOf(p)) > 0.25;

/** Kept in the water, `inset` px from its edge. */
export function inWater(p: Pt, inset: number): Pt {
  const e =
    ((p.x - POND.x) / (POND.rx - inset)) ** 2 +
    ((p.y - POND.y) / (POND.ry - inset)) ** 2;
  if (e <= 1) return p;
  const k = 1 / Math.sqrt(e);
  return { x: POND.x + (p.x - POND.x) * k, y: POND.y + (p.y - POND.y) * k };
}
/** Kept `clear` px off the line and the bobber; `up`: how far over its place
 *  on the water the animal's middle is. */
export function offLine(p: Pt, clear: number, up = 0): Pt {
  const { ax, ay, bx, by } = LINE_ZONE,
    y = p.y - up,
    vx = bx - ax,
    vy = by - ay,
    t = Math.max(
      0,
      Math.min(1, ((p.x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)),
    ),
    dx = p.x - ax - vx * t,
    dy = y - ay - vy * t,
    d = Math.hypot(dx, dy);
  if (d >= clear) return p;
  return d
    ? { x: p.x + (dx / d) * (clear - d), y: p.y + (dy / d) * (clear - d) }
    : { x: p.x + clear, y: p.y };
}

/** Something that has just fallen into the water. */
export interface Splash extends Pt {
  /** Seconds since. */
  age: number;
  /** 1: a fish leaping; less, a smaller one, that scares from less far. */
  size: number;
}
/** Away from it, `far` px, where `keep` lets it be: round to a side when the
 *  bank is right behind. */
export function awayFrom(me: Pt, it: Pt, far: number, keep: (p: Pt) => Pt): Pt {
  const way = Math.atan2(me.y - it.y, me.x - it.x);
  let best = me,
    most = -1;
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
    const spot = keep({
        x: me.x + Math.cos(way + turn) * far,
        y: me.y + Math.sin(way + turn) * far,
      }),
      d = gap(spot, it);
    // (A turn has to be worth it.)
    if (d > most + 8) {
      most = d;
      best = spot;
    }
  }
  return best;
}
/** The splash an animal at `me` darts from: one this near and this fresh. */
export const scareOf = (
  me: Pt,
  splashes: readonly Splash[],
  far: number,
  fresh: number,
) =>
  nearestOf(
    me,
    splashes,
    far,
    (s) => s.age < fresh && gap(me, s) < far * s.size,
  );
