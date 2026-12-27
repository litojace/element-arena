/**
 * A bubble's body: a soft oval, a little squarer than an ellipse (a
 * superellipse), so words fill it without strips of empty paper.
 */
export interface Point {
  x: number;
  y: number;
}

/** An oval by its middle, half its width and half its height, px. */
export interface Oval extends Point {
  a: number;
  b: number;
}

/** 2 is an ellipse, 4 nearly a rounded box. */
const SQUARENESS = 2.35;

/** An oval's half width at height `y` from its middle, as a share of its
 *  widest, when it is `b` high from middle to top. */
export const spanAt = (y: number, b: number) =>
  Math.max(0, 1 - Math.abs(y / b) ** SQUARENESS) ** (1 / SQUARENESS);

/** The point of the rim seen from the middle at `angle`. */
export function rimAt({ x, y, a, b }: Oval, angle: number): Point {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const r =
    (Math.abs(c / a) ** SQUARENESS + Math.abs(s / b) ** SQUARENESS) **
    (-1 / SQUARENESS);
  return { x: x + r * c, y: y + r * s };
}

/** Which way is straight out of the rim at the rim's point `p`: length 1. */
export function outAt({ x, y, a, b }: Oval, p: Point): Point {
  const along = (d: number, half: number) =>
    (Math.sign(d) * Math.abs(d / half) ** (SQUARENESS - 1)) / half;
  const nx = along(p.x - x, a),
    ny = along(p.y - y, b);
  const l = Math.hypot(nx, ny) || 1;
  return { x: nx / l, y: ny / l };
}

/**
 * How `(dx, dy)` measures against the oval `a` by `b` round (0, 0): `size`
 * is 1 on its rim and grows evenly outward, `slope` is how fast per px.
 */
function against(dx: number, dy: number, a: number, b: number) {
  const px = Math.abs(dx) / a,
    py = Math.abs(dy) / b;
  const size = (px ** SQUARENESS + py ** SQUARENESS) ** (1 / SQUARENESS);
  if (!size) return { size, slope: 1 / Math.min(a, b) };
  const slope = Math.hypot(
    (px / size) ** (SQUARENESS - 1) / a,
    (py / size) ** (SQUARENESS - 1) / b,
  );
  return { size, slope };
}

/**
 * About how far apart two ovals' rims are, px (under 0: they overlap). Two
 * ovals touch just when one's middle is on the rim of an oval as big as
 * both together round the other's: exact for ovals of one shape, within a
 * few px for any two.
 */
export function apart(p: Oval, q: Oval) {
  const { size, slope } = against(q.x - p.x, q.y - p.y, p.a + q.a, p.b + q.b);
  return (size - 1) / slope;
}

/**
 * How far from `p`'s middle, in the direction of `angle`, an oval `a` by
 * `b` has its own so that their rims are `gap` px apart.
 */
export function stepAt(
  p: Oval,
  { a, b }: { a: number; b: number },
  angle: number,
  gap: number,
): Point {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const { size, slope } = against(c, s, p.a + a, p.b + b);
  const d = (1 + gap * slope) / size;
  return { x: p.x + c * d, y: p.y + s * d };
}

/** `p`, brought straight toward the middle if it is not well inside. */
export function tuckedIn(o: Oval, p: Point): Point {
  const { size } = against(p.x - o.x, p.y - o.y, o.a, o.b);
  const share = Math.min(1, 0.8 / (size || 1));
  return { x: o.x + (p.x - o.x) * share, y: o.y + (p.y - o.y) * share };
}

/** Whether a point is inside the oval grown by `more` px. */
export const holds = (o: Oval, p: Point, more = 0) =>
  against(p.x - o.x, p.y - o.y, o.a + more, o.b + more).size < 1;
