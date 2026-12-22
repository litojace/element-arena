import { mixColour } from "../animation/colour-cycle";
import { TAU, hash, type G } from "../fx-kits";

/**
 * Terradon's stone, the same in its ultimate and its skills: flat facets lit
 * from the upper left, inside one dark outline.
 */
export interface StoneTones {
  ink: number;
  stone: number;
  shade: number;
  pale: number;
}
export const MOUNTAIN_STONE: StoneTones = {
  ink: 0x2f2620,
  stone: 0x9a8c7b,
  shade: 0x62564e,
  pale: 0xcfc2ae,
};
/** The stone with a move's own colour in it (a skin's, or the champion's). */
export const stoneOf = (color: number): StoneTones => ({
  ink: MOUNTAIN_STONE.ink,
  stone: mixColour(MOUNTAIN_STONE.stone, color, 0.3),
  shade: mixColour(MOUNTAIN_STONE.shade, color, 0.16),
  pale: mixColour(MOUNTAIN_STONE.pale, color, 0.12),
});

/**
 * A rough stone round (x, y), turned by `turn`: a boulder with nine sides, a
 * shard with five. `seed` gives each its own outline.
 */
export function roughStone(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  tones: StoneTones,
  { sides = 9, seed = 1, alpha = 1 } = {},
) {
  if (r < 1 || alpha <= 0) return;
  const rim = Array.from({ length: sides }, (_, i) => {
      const a = turn + (i * TAU) / sides + (hash(seed + i) - 0.5) * 0.3,
        d = r * (0.84 + hash(seed * 3 + i) * 0.2);
      return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
    }),
    // Where its facets meet: off the middle, toward the light.
    crown = { x: x - r * 0.16, y: y - r * 0.24 };
  g.lineStyle(Math.min(4, 1.6 + r * 0.12), tones.ink, alpha).strokePoints(
    rim,
    true,
  );
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % sides],
      mx = (p.x + q.x) / 2 - x,
      my = (p.y + q.y) / 2 - y,
      // 1 facing the light, -1 turned from it.
      lit = -(mx * 0.55 + my * 0.83) / r,
      grain = (hash(seed * 7 + i) - 0.5) * 0.24,
      face =
        lit > 0
          ? mixColour(tones.stone, tones.pale, Math.min(1, lit + grain))
          : mixColour(
              tones.stone,
              tones.shade,
              Math.min(1, -lit * 1.2 + grain),
            );
    g.fillStyle(face, alpha).fillTriangle(p.x, p.y, q.x, q.y, crown.x, crown.y);
  });
}
