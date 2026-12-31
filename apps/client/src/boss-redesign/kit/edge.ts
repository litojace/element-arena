// From behind, what leaves a boss's face or chest is hidden by its own body
// first: it is seen from where it comes out past the outline.
import { VIEWS, type Pt } from "./view";

/** The way a view's boss faces on the floor: 0 towards us, 4 up the screen. */
const wayOf = (view: number): Pt => ({
  x: Math.sin(VIEWS[view].yaw),
  y: Math.cos(VIEWS[view].yaw),
});

/** A round part's outline. */
export const circleOf = (at: Pt, r: number, corners = 16): Pt[] =>
  Array.from({ length: corners }, (_, i) => {
    const a = (i / corners) * Math.PI * 2;
    return { x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r };
  });
/**
 * Where something that starts at `from` and goes the way the boss faces comes
 * out past `edge`, a closed outline: `from` itself if nothing is in its way.
 */
export function comesOut(edge: Pt[], from: Pt, view: number): Pt {
  const way = wayOf(view);
  let far = 0;
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length],
      side = { x: b.x - a.x, y: b.y - a.y },
      across = way.x * side.y - way.y * side.x;
    if (Math.abs(across) < 1e-9) return;
    const to = { x: a.x - from.x, y: a.y - from.y },
      along = (to.x * side.y - to.y * side.x) / across,
      share = (to.x * way.y - to.y * way.x) / across;
    if (share >= 0 && share <= 1) far = Math.max(far, along);
  });
  return { x: from.x + way.x * far, y: from.y + way.y * far };
}
