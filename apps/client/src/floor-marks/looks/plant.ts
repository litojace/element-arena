import { hash, type G } from "../../fx-kits";
import { onRing } from "../../ultimate-fx/solids";
import type { MarkLook } from "../mark";
import { WAYS, lay, softPatch, torn } from "../shapes";

const EARTH = 0x2a2014,
  MOSS = 0x4c7238,
  SUNLIT = 0x86ab55;

/** Crumbs of moss, thick in the middle and few at the edge, lit from above. */
function crumbs(g: G, r: number, seed: number, alpha: number) {
  const count = Math.round(16 + r / 2),
    each = Array.from({ length: count }, (_, i) => {
      const size = Math.min(5.5, r * 0.12) * (0.4 + 0.75 * hash(seed + i * 7)),
        far = (r - size) * hash(seed + i * 5) ** 0.8;
      return { size, at: onRing(0, 0, far, i * 2.4 + hash(seed + i)), seed: i };
    }).sort((a, b) => a.at.y - b.at.y);
  for (const { size, at, seed } of each)
    for (const [color, grown, off, share] of [
      [MOSS, 1, 0, 0.7],
      [SUNLIT, 0.55, -size * 0.25, 0.45],
    ])
      g.fillStyle(color, share * alpha).fillPoints(
        torn(size * grown, seed, 0.5, 10).map((p) => ({
          x: at.x + p.x + off,
          y: at.y + p.y + off,
        })),
        true,
      );
}

/** Something grew here and is gone: turned earth, with moss left on it. */
export const MOSSY: MarkLook = {
  life: 2.8,
  paint(g, { x, y, r, seed, alpha, plain }) {
    const way = seed % WAYS,
      size = Math.round(r);
    lay(g, `earth:${size}:${way}`, { x, y }, alpha, (g, a) =>
      softPatch(g, r, way * 79, EARTH, 0.5, a),
    );
    if (!plain)
      lay(g, `moss:${size}:${way}`, { x, y }, alpha, (g, a) =>
        crumbs(g, r, way * 83, a),
      );
  },
};
