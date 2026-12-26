import { hash, type G } from "../../fx-kits";
import { onRing, type Pt } from "../../ultimate-fx/solids";
import type { MarkLook, MarkView } from "../mark";
import { WAYS, lay, softPatch, torn } from "../shapes";

const EARTH = 0x33230f,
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

/** One hole something grew out of: `r` px of turned earth, moss left on it. */
function hole(g: G, at: Pt, r: number, way: number, m: MarkView) {
  const size = Math.round(r);
  lay(g, `earth:${size}:${way}`, at, m.alpha, (g, a) => {
    softPatch(g, r, way * 79, EARTH, 0.5, a);
    // Dug up in its middle.
    g.fillStyle(EARTH, 0.4 * a).fillPoints(torn(r * 0.55, way * 31, 0.6), true);
  });
  if (!m.plain)
    lay(g, `moss:${size}:${way}`, at, m.alpha, (g, a) =>
      crumbs(g, r, way * 83, a),
    );
}

/** Wider than this it was a whole bed: it leaves holes here and there (px). */
const BED = 80;
const HOLES = 8;
/** Where a bed's holes are, spread over it, and how wide each. */
const holesOf = ({ x, y, r, seed }: MarkView) =>
  Array.from({ length: HOLES }, (_, i) => {
    const wide = r * (0.13 + 0.07 * hash(seed + i * 3)),
      out = (r - wide) * Math.sqrt((i + 0.6) / HOLES);
    return { at: onRing(x, y, out, seed + i * 2.4), wide };
  });

/** Something grew here and is gone: turned earth, with moss left on it. */
export const MOSSY: MarkLook = {
  life: 2.8,
  paint(g, m) {
    if (m.r <= BED) return hole(g, m, m.r, m.seed % WAYS, m);
    // On Low every other one.
    holesOf(m).forEach(({ at, wide }, i) => {
      if (!m.plain || i % 2) hole(g, at, wide, (m.seed + i) % WAYS, m);
    });
  },
};
