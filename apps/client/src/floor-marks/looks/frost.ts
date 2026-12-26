import { smoothstep } from "../../animation/fade-curves";
import type { MarkLook } from "../mark";
import { WAYS, drawCracks, forks, lay, softPatch, torn } from "../shapes";
import { wetFloor } from "./water";

const RIME = 0xeef9ff,
  COLD = 0x7fb4d6;

/** Ice struck: rime on the floor, that melts to a damp patch and dries. */
export const FROSTED: MarkLook = {
  life: 2.8,
  paint(g, m) {
    const { x, y, r, seed, k, alpha, plain } = m,
      way = seed % WAYS,
      size = Math.round(r),
      frozen = plain ? 1 : 1 - smoothstep(0.35, 0.7, k);
    if (frozen < 1) wetFloor(g, { ...m, r: r * 0.8 }, 0.8 * (1 - frozen));
    lay(g, `rime:${size}:${way}`, { x, y }, alpha * frozen, (g, a) => {
      softPatch(g, r, way * 61, RIME, 0.55, a);
      // The sheet it froze to in its middle.
      g.fillStyle(RIME, 0.22 * a).fillPoints(
        torn(r * 0.7, way * 47, 0.55),
        true,
      );
    });
    if (!plain)
      lay(g, `ice:${size}:${way}`, { x, y }, alpha * frozen, (g, a) =>
        drawCracks(g, forks(r * 0.9, way * 37 + 2, 5), RIME, COLD, 0.7 * a),
      );
  },
};
