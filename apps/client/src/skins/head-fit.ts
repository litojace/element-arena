import type { Facing } from "../animation/controller";
import { HEAD_ROW_STEP, HEAD_SHAPE, type HeadOutline } from "./head-shape";
import type { Kit } from "./modern-designs";

/**
 * Headwear that sits on the head, not in it (owner, 4 Dec: hats and bands
 * looked laid across the middle of the forehead). Everything here draws from
 * each champion's measured head outline (head-shape.ts), so a band reaches
 * the head's edges at its height in every view and curves round the skull
 * the way a ring round a ball does seen from a little above: lower in the
 * middle than where it meets the outline, from the front and from behind,
 * near level in profile.
 */

/** The view a kit is drawn in. */
export const kitView = (k: Pick<Kit, "side" | "back">): Facing =>
  k.back ? "up" : k.side < 0 ? "left" : k.side > 0 ? "right" : "down";

/** The champion's head outline in the kit's view. */
export const headOutline = (
  k: Pick<Kit, "id" | "side" | "back">,
): HeadOutline => HEAD_SHAPE[k.id][kitView(k)];

const parsed = new Map<string, [number, number][]>();
/** The outline's [left, right] edges, every HEAD_ROW_STEP units from its top. */
function rowsOf(o: HeadOutline) {
  let rows = parsed.get(o.rows);
  if (!rows) {
    rows = o.rows
      .split(" ")
      .map((p) => p.split(",").map(Number) as [number, number]);
    parsed.set(o.rows, rows);
  }
  return rows;
}

/** The head's left and right edge at height y (art units), interpolated. */
export function headSpan(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
): [number, number] {
  const o = headOutline(k);
  const rows = rowsOf(o);
  const t = Math.max(0, (y - o.top) / HEAD_ROW_STEP);
  const i = Math.min(Math.floor(t), rows.length - 2);
  const f = Math.min(1, t - i);
  const [a0, b0] = rows[i],
    [a1, b1] = rows[i + 1];
  return [a0 + (a1 - a0) * f, b0 + (b1 - b0) * f];
}

const r1 = (v: number) => Math.round(v * 10) / 10;
/** How far a band's ends rise above its middle: round the skull in front and behind, near level in profile. */
const sagOf = (k: Pick<Kit, "side">) => (k.side ? 1.5 : 3.5);
/** How far in from the outline a band ends, so its ends sit on the head's own line. */
const INSET = 0.8;

/**
 * One edge of a band round the head whose top edge, in the middle, is at y:
 * the edge `d` units below it. Its ends meet the outline at their own height.
 * Returns the end points and the quadratic's control point.
 */
function bandEdge(k: Pick<Kit, "id" | "side" | "back">, y: number, d: number) {
  const sag = sagOf(k);
  const mid = y + d,
    end = mid - sag;
  const [a, b] = headSpan(k, end);
  const x0 = a + INSET,
    x1 = b - INSET;
  const mx = (x0 + x1) / 2;
  // A quadratic through its middle (mx, mid): control = 2·middle − mean of ends.
  return { x0, x1, end, cx: mx, cy: 2 * mid - end };
}

/** The outline path of a band `h` deep round the head, its top edge's middle at y. */
export function wrapBandPath(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
) {
  const t = bandEdge(k, y, 0),
    b = bandEdge(k, y, h);
  return (
    `M${r1(t.x0)} ${r1(t.end)}Q${r1(t.cx)} ${r1(t.cy)} ${r1(t.x1)} ${r1(t.end)}` +
    `L${r1(b.x1)} ${r1(b.end)}Q${r1(b.cx)} ${r1(b.cy)} ${r1(b.x0)} ${r1(b.end)}Z`
  );
}

/** A band round the head: `h` deep, its top edge's middle at y. */
export const wrapBand = (
  k: Kit,
  y: number,
  h: number,
  fill: string,
  stroke = k.ink,
  sw = 0.8,
) => k.path(wrapBandPath(k, y, h), fill, stroke, sw);

/** A curve along a band at v (0 its top edge, 1 its bottom edge), `inset` in from its ends. */
export function wrapBandLine(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
  v: number,
  inset = 2,
) {
  const e = bandEdge(k, y, h * v);
  // Pull the ends in along the curve's chord; the middle stays.
  return `M${r1(e.x0 + inset)} ${r1(e.end)}Q${r1(e.cx)} ${r1(e.cy)} ${r1(e.x1 - inset)} ${r1(e.end)}`;
}

/** A point on a band's centre line, u from -1 (its left end) to 1 (its right end). */
export function onWrapBand(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
  u: number,
): [number, number] {
  const e = bandEdge(k, y, h / 2);
  const t = (u + 1) / 2;
  const q = (p0: number, p1: number, p2: number) =>
    (1 - t) * (1 - t) * p0 + 2 * t * (1 - t) * p1 + t * t * p2;
  return [r1(q(e.x0, e.cx, e.x1)), r1(q(e.end, e.cy, e.end))];
}

/** The middle of a band's front: where its jewel sits (toward the face in profile). */
export function bandFront(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
): [number, number] {
  return onWrapBand(k, y, h, k.side ? k.side * 0.62 : 0);
}

/** The top of the skull in the kit's view (the head part, ears and crest apart). */
export const skullTop = (k: Pick<Kit, "id" | "side" | "back">) =>
  headOutline(k).top;
/** The top of the eyes (from behind, the front's): a brim or band stays above it. */
export const browLine = (k: Pick<Kit, "id" | "side" | "back">) =>
  headOutline(k).brow;
