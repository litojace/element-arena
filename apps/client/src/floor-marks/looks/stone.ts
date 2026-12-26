import type { MarkLook } from "../mark";
import {
  WAYS,
  drawCracks,
  lay,
  longCrack,
  softPatch,
  starCracks,
} from "../shapes";

/** The dark in a crack, and the raw floor on its lip, on any court. */
const DEEP = 0x1d1613,
  RAW = 0xf3e6d0;

/**
 * Something heavy came down: the floor is pressed in where it struck and
 * cracks run out from there. The court's own boards or stone show through.
 */
export const CRACKED: MarkLook = {
  life: 2.6,
  paint(g, { x, y, r, angle, long, seed, alpha, plain }) {
    const way = seed % WAYS,
      size = Math.round(r);
    if (long) {
      const lies = `${size}:${Math.round(long)}:${angle.toFixed(2)}:${way}`;
      lay(g, `fissure:${lies}`, { x, y }, alpha, (g, a) =>
        drawCracks(g, longCrack(r, angle, long, way * 41), DEEP, RAW, a),
      );
      return;
    }
    if (!plain)
      lay(g, `dent:${size}:${way}`, { x, y }, alpha, (g, a) =>
        softPatch(g, r * 0.5, way * 53, DEEP, 0.3, a),
      );
    lay(g, `cracks:${size}:${way}`, { x, y }, alpha, (g, a) =>
      drawCracks(
        g,
        starCracks(r, way * 41 + 3, r < 45 ? 5 : r < 90 ? 7 : 9),
        DEEP,
        RAW,
        a,
      ),
    );
  },
};
