// A soft body built from a few ellipsoids, and the one smooth outline round
// them all as a view shows it: where two meet, the skin flows over the gap.
import { blob } from "./brush";
import { vec, type Pt, type Vec, type View } from "./view";

export interface Mass {
  at: Vec;
  /** Half-width, half-height, half-length. */
  size: Vec;
}
const AXES = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)];
const STEPS = 96;
/** How far the skin bridges a fold: higher follows each mass more closely. */
const TIGHT = 9;

/** An ellipsoid on screen: its middle, and u → |M u|² for its outline. */
function shadowOf({ at, size }: Mass, view: View) {
  let xx = 0,
    xy = 0,
    yy = 0;
  AXES.forEach((axis, i) => {
    const r = [size.x, size.y, size.z][i],
      d = view.turn(axis);
    xx += (d.x * r) ** 2;
    xy -= d.x * d.y * r * r;
    yy += (d.y * r) ** 2;
  });
  const det = xx * yy - xy * xy,
    c = view.at(at);
  // The inverse form: p is inside when a·x² + 2b·xy + d·y² < 1.
  return { c, a: yy / det, b: -xy / det, d: xx / det };
}
/** The middle its outline is drawn round: anything drawn in towards it stays inside. */
export function middleOf(masses: Mass[], view: View): Pt {
  const at = masses.map((m) => view.at(m.at));
  return {
    x: at.reduce((s, p) => s + p.x, 0) / at.length,
    y: at.reduce((s, p) => s + p.y, 0) / at.length,
  };
}
/** The points of a body's outline, clockwise from the right. */
export function rim(masses: Mass[], view: View, grow = 0): Pt[] {
  const shadows = masses.map((m) => shadowOf(m, view)),
    middle = middleOf(masses, view);
  return Array.from({ length: STEPS }, (_, i) => {
    const t = (i / STEPS) * Math.PI * 2,
      ux = Math.cos(t),
      uy = Math.sin(t);
    // How far out each ellipse reaches along this ray, softly the farthest.
    const reach = shadows.map(({ c, a, b, d }) => {
      const x = middle.x - c.x,
        y = middle.y - c.y,
        A = a * ux * ux + 2 * b * ux * uy + d * uy * uy,
        B = a * x * ux + b * (x * uy + y * ux) + d * y * uy,
        C = a * x * x + 2 * b * x * y + d * y * y - 1,
        D = B * B - A * C;
      return D < 0 ? 0 : Math.max(0, (-B + Math.sqrt(D)) / A);
    });
    const far = Math.max(...reach),
      r =
        far *
          Math.pow(
            reach.reduce((s, v) => s + (v / far) ** TIGHT, 0),
            1 / TIGHT,
          ) +
        grow;
    return { x: middle.x + ux * r, y: middle.y + uy * r };
  });
}
/** That outline as one closed shape. */
export const outlineOf = (masses: Mass[], view: View, grow = 0) =>
  blob(rim(masses, view, grow));
/** The body's edge at x, on one side of its middle: 1 below it, −1 above. */
function edgeAt(edge: Pt[], x: number, side: 1 | -1): Pt {
  const xs = edge.map((p) => p.x),
    at = Math.max(Math.min(...xs) + 6, Math.min(Math.max(...xs) - 6, x)),
    middle = edge.reduce((s, p) => s + p.y, 0) / edge.length;
  return edge
    .filter((p) => (p.y - middle) * side > 0)
    .reduce((a, b) => (Math.abs(b.x - at) < Math.abs(a.x - at) ? b : a));
}
/** The body's lower edge at x, and its upper one. */
export const underside = (edge: Pt[], x: number) => edgeAt(edge, x, 1);
export const topside = (edge: Pt[], x: number) => edgeAt(edge, x, -1);
