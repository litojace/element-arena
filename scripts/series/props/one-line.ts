/**
 * Several soft shapes drawn as one: a line round all of them together, and no
 * line where one lies over another. For limbs whose parts come near each other
 * (leg.ts, over-the-lid.ts).
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Point } from "../engine/arms";
import { hullOf, outOf } from "./outline";

/** The line lies half in and half out of the game's edge. Here all of it is
 *  outside: draw the shapes this much smaller. */
export const INSET = CHAMPION_OUTLINE / 2;
/** Everything that isn't inside a shape is inside this. */
const FAR = 400;

/** A stretch of limb: the hull of a circle at each end of it, clockwise. */
export function stretch(a: Point, ra: number, b: Point, rb: number) {
  const path = new Path2D(),
    arcs = hullOf(a, ra, b, rb);
  for (const { at, r, from, to } of arcs) path.arc(at.x, at.y, r, from, to);
  if (arcs.length > 1) path.closePath();
  return path;
}
/** Where a line comes from nothing: from so far along `way`, one long, until
 *  it has its full width. */
export interface Swells {
  way: Point;
  from: number;
  to: number;
}
const SWELL_STEPS = 30;
/** Each stretch of `way` on its own, the line as wide there as it is by then. */
function strokeSwelling(
  c: CanvasRenderingContext2D,
  shapes: readonly Path2D[],
  { way, from, to }: Swells,
) {
  const step = (to - from) / SWELL_STEPS;
  for (let i = 0; i <= SWELL_STEPS; i++) {
    const k = Math.min(1, (i + 0.5) / SWELL_STEPS),
      band = new Path2D(),
      [a, b] = [
        from + step * i,
        i < SWELL_STEPS ? from + step * (i + 1.3) : FAR,
      ],
      corner = (along: number, across: number) =>
        [
          way.x * along - way.y * across,
          way.y * along + way.x * across,
        ] as const;
    band.moveTo(...corner(a, -FAR));
    band.lineTo(...corner(a, FAR));
    band.lineTo(...corner(b, FAR));
    band.lineTo(...corner(b, -FAR));
    band.closePath();
    c.save();
    c.clip(band);
    c.lineWidth = CHAMPION_OUTLINE * 2 * k * k * (3 - 2 * k);
    for (const shape of shapes) c.stroke(shape);
    c.restore();
  }
}
/** The line round them all, whole or from nothing. All of them are clockwise:
 *  one laid over another would else be a hole. */
export function drawLineRound(
  c: CanvasRenderingContext2D,
  shapes: readonly Path2D[],
  ink: string,
  swells?: Swells,
) {
  c.save();
  for (const shape of shapes) {
    const outside = new Path2D();
    outside.rect(-FAR, -FAR, FAR * 2, FAR * 2);
    outside.addPath(shape);
    c.clip(outside, "evenodd");
  }
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.lineJoin = "round";
  c.strokeStyle = ink;
  if (swells) strokeSwelling(c, shapes, swells);
  else for (const shape of shapes) c.stroke(shape);
  c.restore();
}
/** An edge as one closed path. */
export function pathOf(edge: readonly Point[]) {
  const path = new Path2D();
  edge.forEach(({ x, y }, i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
  return path;
}
/** So far in under the fur that line begins: no hairline between the two. */
const UNDER = 0.12;
/** A line along an edge, clockwise, all of it outside that edge, so `thick` at
 *  each of its points: 1 is the game's own. */
export function drawLineAlong(
  c: CanvasRenderingContext2D,
  edge: readonly Point[],
  thick: readonly number[],
  ink: string,
) {
  c.fillStyle = ink;
  c.fill(
    bandAlong(edge, (i) => ({
      inside: UNDER * thick[i],
      outside: CHAMPION_OUTLINE * thick[i],
    })),
  );
}
/** A band along an edge, so wide on either side of it at each of its points. */
export function bandAlong(
  edge: readonly Point[],
  wideAt: (i: number) => { inside: number; outside: number },
) {
  const out = outOf(edge),
    path = new Path2D(),
    sides = edge.map((at, i) => {
      const { inside, outside } = wideAt(i),
        off = (far: number): Point => ({
          x: at.x + out[i].x * far,
          y: at.y + out[i].y * far,
        });
      return { none: !inside && !outside, in: off(-inside), out: off(outside) };
    });
  sides.forEach((side, i) => {
    const next = sides[(i + 1) % sides.length];
    if (side.none && next.none) return;
    [side.in, side.out, next.out, next.in].forEach(({ x, y }, n) =>
      n ? path.lineTo(x, y) : path.moveTo(x, y),
    );
    path.closePath();
  });
  return path;
}
/** That line, then one coat over all of them. */
export function drawAsOne(
  c: CanvasRenderingContext2D,
  shapes: readonly Path2D[],
  ink: string,
  coat: string | CanvasGradient,
  swells?: Swells,
) {
  drawLineRound(c, shapes, ink, swells);
  fillAsOne(c, shapes, coat);
}
/** The coat alone. */
export function fillAsOne(
  c: CanvasRenderingContext2D,
  shapes: readonly Path2D[],
  coat: string | CanvasGradient,
) {
  const whole = new Path2D();
  for (const shape of shapes) whole.addPath(shape);
  c.fillStyle = coat;
  c.fill(whole, "nonzero");
}
