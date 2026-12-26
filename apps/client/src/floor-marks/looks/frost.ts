import { smoothstep } from "../../animation/fade-curves";
import { TAU, hash, type G } from "../../fx-kits";
import { onRing } from "../../ultimate-fx/solids";
import type { MarkLook } from "../mark";
import { WAYS, lay, softPatch } from "../shapes";
import { wetFloor } from "./water";

const RIME = 0xeef9ff,
  COLD = 0x7fb4d6;

/** Ferns of frost, grown out from the middle. */
function ferns(g: G, r: number, seed: number, alpha: number) {
  const count = r < 45 ? 6 : 9;
  // A cold line under the white one: it has to show on pale wood too.
  for (const [wide, color, share, drop] of [
    [2.6, COLD, 0.55, 1],
    [1.3, RIME, 0.95, 0],
  ]) {
    g.lineStyle(wide, color, share * alpha);
    for (let i = 0; i < count; i++) {
      const way = ((i + 0.5 * (hash(seed + i) - 0.5)) / count) * TAU,
        long = r * (0.62 + 0.3 * hash(seed + i * 3)),
        root = onRing(0, drop, r * 0.12, way),
        tip = onRing(0, drop, long, way);
      g.lineBetween(root.x, root.y, tip.x, tip.y);
      for (const [at, barb] of [
        [0.45, 0.26],
        [0.66, 0.2],
        [0.84, 0.12],
      ])
        for (const side of [1, -1]) {
          const p = onRing(0, drop, long * at, way),
            q = onRing(p.x, p.y, r * barb, way + side * 0.8);
          g.lineBetween(p.x, p.y, q.x, q.y);
        }
    }
  }
}

/** Ice struck: rime on the floor, that melts to a damp patch and dries. */
export const FROSTED: MarkLook = {
  life: 2.8,
  paint(g, m) {
    const { x, y, r, seed, k, alpha, plain } = m,
      way = seed % WAYS,
      size = Math.round(r),
      frozen = plain ? 1 : 1 - smoothstep(0.35, 0.7, k);
    if (frozen < 1) wetFloor(g, { ...m, r: r * 0.8 }, 0.8 * (1 - frozen));
    lay(g, `rime:${size}:${way}`, { x, y }, alpha * frozen, (g, a) =>
      softPatch(g, r * 0.9, way * 61, RIME, 0.5, a),
    );
    if (!plain)
      lay(g, `ferns:${size}:${way}`, { x, y }, alpha * frozen, (g, a) =>
        ferns(g, r, way * 37, a),
      );
  },
};
