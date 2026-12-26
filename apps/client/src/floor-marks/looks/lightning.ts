import type { MarkLook } from "../mark";
import { WAYS, drawCracks, lay, softPatch, starCracks } from "../shapes";

const CHAR = 0x17141f,
  ASH = 0xd9d6e4;

/** Lightning went to ground: a burn no larger than a hand, forked like it. */
export const BOLT_BURN: MarkLook = {
  life: 1.8,
  paint(g, { x, y, r, seed, alpha, plain }) {
    const way = seed % WAYS,
      size = Math.round(r);
    lay(g, `char:${size}:${way}`, { x, y }, alpha, (g, a) =>
      softPatch(g, r * 0.6, way * 71, CHAR, 0.5, a),
    );
    if (plain) return;
    // Thin as hair: the way the current went, not a floor broken open.
    lay(g, `forks:${size}:${way}`, { x, y }, 0.8 * alpha, (g, a) =>
      drawCracks(
        g,
        starCracks(r, way * 43 + 5, 6).map((c) => ({
          ...c,
          wide: c.wide * 0.55,
        })),
        CHAR,
        ASH,
        a,
      ),
    );
  },
};
