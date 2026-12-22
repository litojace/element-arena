import { mixColour } from "../../animation/colour-cycle";
import type { G } from "../../fx-kits";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import { GREEN } from "./moss";

/**
 * Mossloth's snapper, a little flower with a mouth: two green lobes, coral
 * inside like the garden's blooms, with round milk teeth. Cute, never mean.
 */
const CORAL = 0xff7d68;
const DEEP = 0xb8394a;
const TOOTH = 0xfff6e0;

/**
 * One lobe hinged at (x, y), pointing along `way` on the screen; `side` says
 * which of its long edges is the mouth's, with the teeth on it.
 */
function lobe(
  g: G,
  x: number,
  y: number,
  long: number,
  way: number,
  side: 1 | -1,
  color: number,
  alpha: number,
) {
  if (long < 1.5 || alpha <= 0) return;
  const c = Math.cos(way),
    s = Math.sin(way),
    at = (u: number, v: number): Pt => ({
      x: x + (c * u - s * v * side) * long,
      y: y + (s * u + c * v * side) * long,
    }),
    // The mouth's edge is all but straight, the back is round.
    mouth = [at(0, 0), at(0.35, 0.1), at(0.75, 0.08), at(1, -0.12)],
    back = [at(0.94, -0.42), at(0.62, -0.62), at(0.24, -0.52), at(0, -0.2)],
    teeth = [0.24, 0.46, 0.68, 0.88];
  const ink = Math.min(1.8, long * 0.12);
  g.fillStyle(GREEN.ink, alpha);
  for (const u of teeth) {
    const p = at(u, 0.14);
    g.fillCircle(p.x, p.y, long * 0.095 + ink * 0.7);
  }
  g.fillStyle(TOOTH, alpha);
  for (const u of teeth) {
    const p = at(u, 0.14);
    g.fillCircle(p.x, p.y, long * 0.095);
  }
  g.lineStyle(ink * 2, GREEN.ink, alpha).strokePoints(
    [...mouth, ...back],
    true,
  );
  g.fillStyle(mixColour(GREEN.leaf, color, 0.25), alpha).fillPoints(
    [...mouth, ...back],
    true,
  );
  // The coral inside, along the mouth.
  g.fillStyle(DEEP, alpha).fillPoints(
    [...mouth, at(0.8, -0.24), at(0.4, -0.26), at(0.08, -0.12)],
    true,
  );
  g.fillStyle(CORAL, alpha).fillPoints(
    [...mouth, at(0.76, -0.12), at(0.4, -0.12)],
    true,
  );
}

/** Its head on a stalk: `gape` 0 shut to a bud, 1 open, 2 flat. */
export function snapper(
  g: G,
  p: Pt,
  long: number,
  lean: number,
  gape: number,
  color: number,
  alpha: number,
) {
  const up = -Math.PI / 2 + lean,
    open = 0.1 + 0.62 * gape;
  lobe(g, p.x, p.y, long, up - open, 1, color, alpha);
  lobe(g, p.x, p.y, long, up + open, -1, color, alpha);
}

/** A stalk with its leaves, from `foot` to `top`. */
export function stalk(
  g: G,
  foot: Pt,
  top: Pt,
  leaves: number,
  size: number,
  alpha: number,
) {
  g.lineStyle(5, GREEN.ink, alpha).lineBetween(foot.x, foot.y, top.x, top.y);
  g.lineStyle(2.6, GREEN.leaf, alpha).lineBetween(foot.x, foot.y, top.x, top.y);
  for (let i = 0; i < leaves; i++) {
    const t = i < 2 ? 0.28 : 0.62,
      side = i % 2 ? 1 : -1,
      from = {
        x: foot.x + (top.x - foot.x) * t,
        y: foot.y + (top.y - foot.y) * t,
      },
      tip = { x: from.x + side * size, y: from.y - size * 0.34 };
    leaf(
      g,
      from,
      { x: tip.x + side * 2, y: tip.y - 0.6 },
      size * 0.3 + 1.6,
      GREEN.ink,
      alpha,
      0.4,
    );
    leaf(g, from, tip, size * 0.3, i % 2 ? GREEN.shade : GREEN.lit, alpha, 0.3);
  }
}
