import { smoothstep } from "../../animation/fade-curves";
import type { G } from "../../fx-kits";
import type { MarkLook, MarkView } from "../mark";
import { WAYS, lay, splash } from "../shapes";

/** Wet boards and wet stone are the same floor, only darker. */
const WET = 0x14263a,
  SKY = 0xeaf7ff;
/** How much of its width it has lost when it is dry. */
const DRAWS_IN = 0.16;

/** Wet floor round the middle of `m`, `strength` of it, drying as it goes. */
export function wetFloor(g: G, m: MarkView, strength: number) {
  const { x, y, r, seed, k, plain } = m,
    way = seed % WAYS,
    size = Math.round(r),
    alpha = m.alpha * strength,
    drawn = plain ? 1 : 1 - DRAWS_IN * k;
  lay(
    g,
    `wet:${size}:${way}`,
    { x, y },
    0.3 * alpha,
    (g, a) => splash(g, r, way * 59, WET, a),
    drawn,
  );
  if (plain) return;
  // The sky in it, gone as soon as it is only damp.
  lay(
    g,
    `sheen:${size}:${way}`,
    { x, y },
    0.45 * alpha * (1 - smoothstep(0.1, 0.55, k)),
    (g, a) => {
      g.fillStyle(SKY, a);
      for (const [dx, dy, w] of [
        [-0.2, -0.2, 0.34],
        [0.16, 0.06, 0.2],
        [-0.28, 0.14, 0.13],
      ])
        g.fillEllipse(r * dx, r * dy, r * w, r * w * 0.2, 14);
    },
    drawn,
  );
}

/** Water struck and ran off: a wet patch that dries from its edge. */
export const WET_PATCH: MarkLook = {
  life: 2.8,
  paint: (g, m) => wetFloor(g, m, 1),
};
