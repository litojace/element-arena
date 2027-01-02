/**
 * Boxes and tubes seen the way the Plaza is: from above, turned to the right,
 * so their back, right side and top show. A thing is laid out in its own
 * three directions (`right`, `ahead`, `up`, in Plaza px from the middle of
 * its feet) and `at` places them on the screen, so all its edges agree.
 */
export type Ctx = CanvasRenderingContext2D;
export type Spot = readonly [number, number];
/** A flat side of something: its two directions to a place on the screen. */
export type Side = (u: number, v: number) => Spot;

/** How far it is turned to the right of straight up the screen (radians). */
const TURN = (50 * Math.PI) / 180;
/** How much of a length on the ground, away from us, is seen. */
const GROUND = 0.45;
const SIN = Math.sin(TURN),
  COS = Math.cos(TURN);
/** A place in the thing's own three directions, on the screen. */
export const at = (right: number, ahead: number, up: number): Spot => [
  right * COS + ahead * SIN,
  -(ahead * COS - right * SIN) * GROUND - up,
];

/** The dark edge round every part. */
export const EDGE = "#2b2440";

export function trace(g: Ctx, spots: readonly Spot[]) {
  g.beginPath();
  spots.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}
/** A rectangle on a side, its corners round: all alike, or each by itself
 * (far top, near top, near bottom, far bottom, along `u`). */
export function plate(
  side: Side,
  [u0, v0, u1, v1]: readonly [number, number, number, number],
  round: number | readonly [number, number, number, number] = 0,
): Spot[] {
  const by = typeof round === "number" ? [round, round, round, round] : round;
  return [
    [u1, v1, -1, -1],
    [u0, v1, 1, -1],
    [u0, v0, 1, 1],
    [u1, v0, -1, 1],
  ].flatMap(([u, v, inU, inV], quarter) => {
    const r = by[quarter];
    return Array.from({ length: 6 }, (_, i) => {
      const a = ((quarter + i / 5) * Math.PI) / 2;
      return side(u + inU * r + Math.cos(a) * r, v + inV * r + Math.sin(a) * r);
    });
  });
}
/** A circle on a side. */
export const disc = (side: Side, u: number, v: number, r: number): Spot[] =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return side(u + Math.cos(a) * r, v + Math.sin(a) * r);
  });
export function fill(
  g: Ctx,
  spots: readonly Spot[],
  paint: string | CanvasGradient,
) {
  trace(g, spots);
  g.fillStyle = paint;
  g.fill();
}
/** The dark edge showing past a shape: laid under its fill. */
function edge(g: Ctx, spots: readonly Spot[], width = 1.1) {
  trace(g, spots);
  g.strokeStyle = EDGE;
  g.lineJoin = "round";
  g.lineWidth = width * 2;
  g.stroke();
}
/** Tones from the top to the bottom. */
export function down(g: Ctx, y0: number, y1: number, ...tones: string[]) {
  const paint = g.createLinearGradient(0, y0, 0, y1);
  tones.forEach((c, i) => paint.addColorStop(i / (tones.length - 1), c));
  return paint;
}
/** The side toward us, the one to the right, and the top. */
export const back =
  (ahead: number): Side =>
  (u, v) =>
    at(u, ahead, v);
export const rightSide =
  (right: number): Side =>
  (u, v) =>
    at(right, u, v);
const top =
  (up: number): Side =>
  (u, v) =>
    at(u, v, up);

interface Box {
  right: readonly [number, number];
  ahead: readonly [number, number];
  up: readonly [number, number];
}
interface Tones {
  top: string;
  back: readonly [string, string];
  side: readonly [string, string];
}
/** A box: its three sides we see, one edge round them all. */
export function box(g: Ctx, b: Box, tones: Tones, round = 0) {
  const [r0, r1] = b.right,
    [a0, a1] = b.ahead,
    [u0, u1] = b.up;
  // Round only where the box ends: where two sides meet, both run to the edge.
  const lid = plate(top(u1), [r0, a0, r1, a1]),
    flank = plate(rightSide(r1), [a0, u0, a1, u1], [0, 0, 0, round]),
    rear = plate(back(a0), [r0, u0, r1, u1], [0, 0, round, 0]);
  for (const side of [lid, flank, rear]) edge(g, side);
  const y0 = at(r0, a0, u1)[1],
    y1 = at(r1, a0, u0)[1];
  fill(g, lid, tones.top);
  fill(g, flank, down(g, y0, y1, ...tones.side));
  fill(g, rear, down(g, y0, y1, ...tones.back));
}
/** A tube pointing where the camera looks, its far end first. */
export function tube(
  g: Ctx,
  [a0, a1]: readonly [number, number],
  up: number,
  r: number,
  tones: readonly string[],
) {
  const far = disc(back(a1), 0, up, r),
    near = disc(back(a0), 0, up, r);
  const steps = 10;
  const rings = Array.from({ length: steps + 1 }, (_, i) =>
    disc(back(a1 + ((a0 - a1) * i) / steps), 0, up, r),
  );
  for (const ring of [far, near]) edge(g, ring);
  for (const ring of rings) edge(g, ring);
  const y = far.map((s) => s[1]);
  const paint = down(g, Math.min(...y), Math.max(...y) + 3, ...tones);
  for (const ring of rings) fill(g, ring, paint);
}
