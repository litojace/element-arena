import type { MarkLook } from "../mark";
import { mixColour } from "../../animation/colour-cycle";
import { broken, drawCracks, drawPlates, longCrack } from "../cracks";
import { WAYS, lay, softPatch } from "../shapes";

/** The dark in a crack, and the raw floor on its lip, on any court. */
const DEEP = 0x1d1613,
  RAW = 0xf3e6d0;

/**
 * Something heavy came down: the floor is pressed in where it struck and
 * cracks run out from there. The court's own boards or stone show through.
 */
export const CRACKED: MarkLook = {
  life: 2.6,
  paint(g, { x, y, r, angle, long, seed, alpha, dark }) {
    const way = seed % WAYS,
      ink = dark ?? DEEP,
      lip = dark === undefined ? RAW : mixColour(dark, 0xffffff, 0.8),
      size = `${ink}:${Math.round(r)}`;
    if (long) {
      const lies = `${size}:${Math.round(long)}:${angle.toFixed(2)}:${way}`;
      lay(g, `fissure:${lies}`, { x, y }, alpha, (g, a) =>
        drawCracks(g, longCrack(r, angle, long, way * 41), ink, lip, a),
      );
      return;
    }
    lay(g, `dent:${size}:${way}`, { x, y }, alpha, (g, a) =>
      softPatch(g, r * 0.62, way * 53, ink, 0.26, a),
    );
    lay(g, `broken:${size}:${way}`, { x, y }, alpha, (g, a) => {
      const { cracks, plates } = broken(
        r,
        way * 41 + 3,
        r < 45 ? 5 : r < 90 ? 6 : 8,
      );
      drawPlates(g, plates, ink, lip, a);
      drawCracks(g, cracks, ink, lip, a);
    });
  },
};
