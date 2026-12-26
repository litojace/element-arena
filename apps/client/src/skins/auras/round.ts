import { circle, drawsTriangles, shape, type G, type Pt } from "./aura-kit";

/**
 * Small round marks with few corners in a match, where every corner costs a
 * triangle and the mark is a few pixels across, and twice as many on the
 * menus, where a card shows it large.
 */
export const corners = (g: G, few: number) =>
  drawsTriangles(g) ? few : few * 2;

const RINGS = new Map<number, Pt[]>();
/** A circle's corners, worked out once. */
function ring(n: number) {
  let at = RINGS.get(n);
  if (!at) RINGS.set(n, (at = circle(n)));
  return at;
}
/** A round mark `r` across to each side, `high` up and down. */
export const bead = (
  g: G,
  p: Pt,
  r: number,
  color: number,
  { few = 6, high = r } = {},
) =>
  shape(
    g,
    ring(corners(g, few)).map((c) => ({
      x: p.x + c.x * r,
      y: p.y + c.y * high,
    })),
    color,
  );
