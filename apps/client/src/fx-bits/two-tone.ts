import type { G } from "../fx-kits";
import { fillQuad } from "../graphics-list/band-shape";
import { mixColour } from "../animation/colour-cycle";
import type { Pt } from "../ultimate-fx/solids";

/**
 * Two tones in one thin shape, the one running into the other, where two
 * lines side by side would be two: a crack and its lit lip, a lit rim and the
 * ink under it. A thin shape costs the GPU by its length and hardly by its
 * width, so this is half the price.
 */
export interface EdgeTone {
  /** How far out from the line itself this edge is, square to it. */
  out: number;
  color: number;
  alpha: number;
}

/** How level the way from p to q is: 1 across the screen, 0 straight down it. */
export const levelness = (p: Pt, q: Pt) =>
  Math.abs(q.x - p.x) / (Math.hypot(q.x - p.x, q.y - p.y) || 1);

/** A line from p to q, one tone at its upper edge and another at its lower. */
export function twoToneLine(
  g: G,
  p: Pt,
  q: Pt,
  upper: EdgeTone,
  lower: EdgeTone,
) {
  const long = Math.hypot(q.x - p.x, q.y - p.y);
  if (!long) return;
  // Square to the line, down the screen.
  const turn = q.x < p.x ? -1 / long : 1 / long,
    nx = -(q.y - p.y) * turn,
    ny = (q.x - p.x) * turn;
  // The plain style first: Phaser's Canvas renderer knows no other.
  g.fillStyle(
    mixColour(upper.color, lower.color, 0.5),
    (upper.alpha + lower.alpha) / 2,
  ).fillGradientStyle(
    upper.color,
    upper.color,
    lower.color,
    lower.color,
    upper.alpha,
    upper.alpha,
    lower.alpha,
    lower.alpha,
  );
  fillQuad(
    g,
    p.x - nx * upper.out,
    p.y - ny * upper.out,
    p.x + nx * lower.out,
    p.y + ny * lower.out,
    q.x + nx * lower.out,
    q.y + ny * lower.out,
    q.x - nx * upper.out,
    q.y - ny * upper.out,
  );
}
