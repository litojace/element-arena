// Solids put together: bounded so a page paints fast, several as one, boxed,
// and moved to a place of their own.
import { vec, type Vec } from "../kit/view";
import type { Field } from "./field";

/** How far out a bound stays from its solid, so its edge never shows in the shade. */
const SLACK = 22;
/** A solid that is only worked out near its own round bounds. */
export const bounded =
  (at: Vec, r: number, field: Field): Field =>
  (x, y, z) => {
    const far = Math.hypot(x - at.x, y - at.y, z - at.z) - r;
    return far > SLACK ? far : field(x, y, z);
  };
/** Whichever of them is nearest. */
export const any =
  (...fields: Field[]): Field =>
  (x, y, z) => {
    let d = Infinity;
    for (const f of fields) d = Math.min(d, f(x, y, z));
    return d;
  };
/** A box, `half` its size, its edges rounded by `round`. */
export const box =
  (half: Vec, round: number): Field =>
  (x, y, z) => {
    const a = Math.abs(x) - half.x + round,
      b = Math.abs(y) - half.y + round,
      c = Math.abs(z) - half.z + round;
    return (
      Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) +
      Math.min(0, Math.max(a, b, c)) -
      round
    );
  };
/** A solid moved to `at` and turned there by `roll`, in the plane that faces the front. */
export function rolled(at: Vec, roll: number) {
  const c = Math.cos(roll),
    s = Math.sin(roll);
  /** A point of the body as the solid itself knows it. */
  const own = (x: number, y: number, z: number): Vec => {
    const a = x - at.x,
      b = y - at.y;
    return vec(a * c + b * s, b * c - a * s, z - at.z);
  };
  return {
    own,
    field:
      (f: Field): Field =>
      (x, y, z) => {
        const p = own(x, y, z);
        return f(p.x, p.y, p.z);
      },
  };
}
