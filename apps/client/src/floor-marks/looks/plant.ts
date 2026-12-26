import { TAU, hash, type G } from "../../fx-kits";
import { onRing } from "../../ultimate-fx/solids";
import type { MarkLook } from "../mark";
import { WAYS, lay, softPatch, torn } from "../shapes";

const EARTH = 0x2a2014,
  MOSS = 0x4c7238,
  SUNLIT = 0x86ab55;

/** Cushions of moss, each lit on its upper left. */
function cushions(g: G, r: number, seed: number, alpha: number) {
  const count = r < 45 ? 6 : 10;
  for (let i = 0; i < count; i++) {
    const size = r * (0.12 + 0.1 * hash(seed + i * 7)),
      at = onRing(
        0,
        0,
        (r - size) * (0.25 + 0.7 * hash(seed + i * 5)),
        ((i + 0.6 * hash(seed + i)) / count) * TAU,
      );
    for (const [color, grown, off] of [
      [MOSS, 1, 0],
      [SUNLIT, 0.55, -size * 0.22],
    ])
      g.fillStyle(color, (grown === 1 ? 0.7 : 0.6) * alpha).fillPoints(
        torn(size * grown, seed + i * 19, 8, 0.3).map((p) => ({
          x: at.x + p.x + off,
          y: at.y + p.y + off,
        })),
        true,
      );
  }
}

/** Something grew here and is gone: turned earth, with moss left on it. */
export const MOSSY: MarkLook = {
  life: 2.8,
  paint(g, { x, y, r, seed, alpha, plain }) {
    const way = seed % WAYS,
      size = Math.round(r);
    lay(g, `earth:${size}:${way}`, { x, y }, alpha, (g, a) =>
      softPatch(g, r * 0.85, way * 79, EARTH, 0.34, a),
    );
    if (!plain)
      lay(g, `moss:${size}:${way}`, { x, y }, alpha, (g, a) =>
        cushions(g, r, way * 83, a),
      );
  },
};
