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
/** The line round them, then one coat over all of them. All of them are
 *  clockwise: one laid over another would else be a hole. */
export function drawAsOne(
  c: CanvasRenderingContext2D,
  shapes: readonly Path2D[],
  line: string | CanvasGradient,
  coat: string | CanvasGradient,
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
  c.strokeStyle = line;
  for (const shape of shapes) c.stroke(shape);
  c.restore();
  const whole = new Path2D();
  for (const shape of shapes) whole.addPath(shape);
  c.fillStyle = coat;
  c.fill(whole, "nonzero");
}
