import { mixColour } from "../animation/colour-cycle";
import type { G } from "../fx-kits";
import { fillRim } from "../graphics-list/outline-rim";
import type { Pt } from "./solids";

/**
 * One broad leaf for Pangrove's ultimate, folded along its rib: one half in
 * light, one in shade. Tools only.
 */
export const LEAF = {
  ink: 0x14331e,
  shade: 0x2c7a3e,
  mid: 0x57b84f,
  lit: 0xb4ea78,
  rib: 0xecfabd,
  brown: 0x9c6b35,
  dead: 0x5d3f24,
};
export interface LeafLook {
  /** 0 in the shade, 1 in full light. */
  light: number;
  /** 0 fresh, 1 dry and brown. */
  age?: number;
}

/** How wide a leaf is along it: round at the stem, drawn out to its tip. */
const SHAPE = [
  [0, 0.12],
  [0.12, 0.62],
  [0.3, 1],
  [0.52, 0.92],
  [0.76, 0.52],
  [1, 0],
] as const;

/**
 * A leaf from its stem at (x, y): `along` reaches its tip, `side` its widest
 * half, both on the screen, so a leaf can lie, lean or turn.
 */
export function broadLeaf(
  g: G,
  x: number,
  y: number,
  along: Pt,
  side: Pt,
  look: LeafLook,
  alpha: number,
) {
  if (alpha <= 0) return;
  const at = (u: number, v: number): Pt => ({
      x: x + along.x * u + side.x * v,
      y: y + along.y * u + side.y * v,
    }),
    left = SHAPE.map(([u, w]) => at(u, w)),
    right = SHAPE.map(([u, w]) => at(u, -w)),
    age = look.age ?? 0,
    dry = (tone: number) =>
      mixColour(
        mixColour(tone, LEAF.brown, Math.min(1, age * 1.6)),
        LEAF.dead,
        Math.max(0, age * 1.6 - 0.8),
      ),
    // The half turned up to the light is the one whose side points up.
    up = side.y < 0,
    bright = dry(mixColour(LEAF.mid, LEAF.lit, look.light)),
    dim = dry(mixColour(LEAF.shade, LEAF.mid, look.light * 0.7));
  fillRim(
    g.fillStyle(LEAF.ink, alpha),
    [...left, ...right.slice(0, -1).reverse()],
    3.2,
  );
  g.fillStyle(up ? bright : dim, alpha).fillPoints([at(0, 0), ...left], true);
  g.fillStyle(up ? dim : bright, alpha).fillPoints([at(0, 0), ...right], true);
  const tip = at(0.94, 0);
  g.lineStyle(1.4, dry(LEAF.rib), 0.9 * alpha).lineBetween(x, y, tip.x, tip.y);
}
