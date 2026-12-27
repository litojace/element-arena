import { mixColour } from "../../animation/colour-cycle";
import type { MarkLook } from "../mark";
import { WAYS, lay, softPatch } from "../shapes";

/** Light lay here: the floor is still a little warm with it, and lets it go. */
export const AFTERGLOW: MarkLook = {
  life: 1.1,
  paint(g, { x, y, r, color, seed, alpha }) {
    const way = seed % WAYS;
    lay(g, `glow:${color}:${Math.round(r)}:${way}`, { x, y }, alpha, (g, a) =>
      softPatch(g, r, way * 89, mixColour(color, 0xffffff, 0.55), 0.34, a),
    );
  },
};
