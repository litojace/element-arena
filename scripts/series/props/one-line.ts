/**
 * Several soft shapes drawn as one: a line round all of them together, and no
 * line where one lies over another. For limbs whose parts come near each other
 * (leg.ts, over-the-lid.ts).
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Point } from "../engine/arms";

/** The line lies half in and half out of the game's edge. Here all of it is
 *  outside: draw the shapes this much smaller. */
export const INSET = CHAMPION_OUTLINE / 2;
/** Everything that isn't inside a shape is inside this. */
const FAR = 400;

/** A stretch of limb: the hull of a circle at each end of it, clockwise. */
export function stretch(a: Point, ra: number, b: Point, rb: number) {
  const path = new Path2D(),
    apart = Math.hypot(b.x - a.x, b.y - a.y),
    way = Math.atan2(b.y - a.y, b.x - a.x);
  if (apart <= Math.abs(ra - rb)) {
    const [at, r] = ra > rb ? [a, ra] : [b, rb];
    path.arc(at.x, at.y, r, 0, Math.PI * 2);
    return path;
  }
  const lean = Math.acos((ra - rb) / apart);
  path.arc(a.x, a.y, ra, way + lean, way - lean + Math.PI * 2);
  path.arc(b.x, b.y, rb, way - lean, way + lean);
  path.closePath();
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
