/**
 * Paint every placed prop (trail-placement.ts) the way its kind is drawn in
 * its own place (vale/draw.ts). Farthest first, so nearer things stand in
 * front; every one with a contact shadow where it meets the ground, all
 * cast in one soft shadow layer (never stacked darker), falling east from
 * the low western sun and longer farther off.
 */
import { castShade, type Ctx } from "../../../comic/scenery/paint/brush";
import { GARDENS_DRAW } from "./gardens/draw";
import type { Burner, Stand } from "./stand";
import { hazeAt } from "./trail-camera";
import type { Placement } from "./trail-placement";
import { PROP_SHAPES, type PropKind } from "./trail-props";
import { SHALLOWS_DRAW } from "./shallows/draw";
import { VALE_DRAW } from "./vale/draw";

const DRAW: Readonly<Record<PropKind, (c: Ctx, s: Stand) => void>> = {
  ...VALE_DRAW,
  ...SHALLOWS_DRAW,
  ...GARDENS_DRAW,
};

const stand = (p: Placement, burner?: Burner): Stand => ({
  x: p.x,
  y: p.y,
  k: p.k,
  seed: p.seed,
  haze: hazeAt(p.y),
  flip: p.flip,
  burner,
});

/** Every prop's contact shadow, east of its foot, in one soft layer. */
export function contactShadows(c: Ctx, placements: readonly Placement[]) {
  castShade(c, (s) => {
    for (const p of placements) {
      const shape = PROP_SHAPES[p.kind];
      if (shape.flat || shape.shaded) continue;
      if (shape.long) {
        s.fillRect(p.box.x0, p.y - 3, p.box.x1 - p.box.x0, 3 + 9 * p.k);
        continue;
      }
      const w = (p.box.x1 - p.box.x0) / 2;
      // Longer the farther off: the sun is low, the ground recedes.
      const reach = 1 + hazeAt(p.y) * 1.5;
      // A building with a footprint (the Coliseum) shades round its own.
      const depth = (shape.footDepth ?? 0) * p.k;
      s.beginPath();
      s.ellipse(
        p.x + w * 0.3 * reach,
        p.y + 1 - depth,
        w * 0.85 * reach,
        Math.max(3, w * 0.16, depth * 1.1),
        0,
        0,
        Math.PI * 2,
      );
      s.fill();
    }
  });
}

/**
 * The order things are painted in: what lies flat on the ground first, so a
 * thing can stand on it (the boulder on the frozen pool), then the rest,
 * farthest first.
 */
export function paintOrder<T extends Pick<Placement, "kind" | "y">>(
  placements: readonly T[],
): T[] {
  const standing = (p: T) => (PROP_SHAPES[p.kind].flat ? 0 : 1);
  return [...placements].sort((a, b) => standing(a) - standing(b) || a.y - b.y);
}

/**
 * Every prop, in that order, its lamps (if any) handed to `burner`; `own`
 * is how some kinds look in this picture alone (a place that has turned).
 */
export function paintProps(
  c: Ctx,
  placements: readonly Placement[],
  burner?: Burner,
  own: Partial<Record<PropKind, (c: Ctx, s: Stand) => void>> = {},
) {
  for (const p of paintOrder(placements))
    (own[p.kind] ?? DRAW[p.kind])(c, stand(p, burner));
}
