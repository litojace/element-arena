import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";

/**
 * Tools the signature effects are drawn with (docs/signature-effects.md):
 * outlines, facets, drops. Tools only: no effect is one of these on its own.
 */
export type G = Phaser.GameObjects.Graphics;
export type Pt = { x: number; y: number };
export const TAU = Math.PI * 2;

/**
 * The effect's own space on the screen: `at` takes a point in effect units
 * round the spot on the floor under the fighter (y up is negative) and `u`
 * a length. A Look effect gets the feet line's origin, `fighterFeet` above
 * that floor.
 */
export interface Stage {
  x: number;
  floor: number;
  u: number;
  at: (p: Pt) => Pt;
}
export function stageAt(x: number, y: number, sc: number, size = 1): Stage {
  const floor = y + WORLD_ART.fighterFeet * sc,
    u = sc * size;
  return { x, floor, u, at: (p) => ({ x: x + p.x * u, y: floor + p.y * u }) };
}

/** A solid shape with its ink outline round it, `line` wide outside it. */
export function solidShape(
  g: G,
  pts: Pt[],
  fill: number,
  ink: number,
  line: number,
  alpha = 1,
) {
  g.lineStyle(line * 2, ink, alpha).strokePoints(pts, true);
  g.fillStyle(fill, alpha).fillPoints(pts, true);
}

/**
 * A cut four-pointed star, long points up and down: ink round it, each
 * point a lit and a shaded facet, as light falls from the upper left.
 */
export function cutStar(
  g: G,
  x: number,
  y: number,
  r: number,
  tones: { ink: number; lit: number; shade: number },
  alpha: number,
) {
  if (alpha <= 0 || r <= 0) return;
  const point = (i: number, k = 1): Pt => {
    const a = (i * TAU) / 8 - Math.PI / 2,
      d = (i % 2 ? 0.26 : i % 4 ? 0.74 : 1) * r * k;
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
  };
  const all = Array.from({ length: 8 }, (_, i) => point(i));
  g.fillStyle(tones.ink, alpha).fillPoints(
    all.map((_, i) => {
      const p = point(i),
        l = Math.hypot(p.x - x, p.y - y) || 1,
        out = Math.min(2.2, r * 0.2);
      return {
        x: p.x + ((p.x - x) / l) * out,
        y: p.y + ((p.y - y) / l) * out,
      };
    }),
    true,
  );
  g.fillStyle(tones.lit, alpha).fillPoints(all, true);
  // Each long point's far side is in shade.
  g.fillStyle(tones.shade, alpha);
  for (const i of [0, 2, 4, 6]) {
    const tip = all[i],
      side = all[(i + 1) % 8];
    g.fillTriangle(x, y, tip.x, tip.y, side.x, side.y);
  }
}
