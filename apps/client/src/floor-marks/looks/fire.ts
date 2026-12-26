import type { MarkLook } from "../mark";
import { WAYS, lay, softPatch } from "../shapes";

const SOOT = 0x1a100c;

/** Fire was here: soot, darkest where it burnt, with no edge to it. */
export const SCORCH: MarkLook = {
  life: 2.6,
  paint(g, { x, y, r, seed, alpha }) {
    const way = seed % WAYS;
    lay(g, `soot:${Math.round(r)}:${way}`, { x, y }, alpha, (g, a) =>
      softPatch(g, r, way * 67, SOOT, 0.6, a),
    );
  },
};
