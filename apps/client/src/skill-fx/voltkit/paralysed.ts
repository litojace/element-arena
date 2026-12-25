import { fadeInOut } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { boltTones, currentLine, drawCurrent } from "../../fx-bits/current";
import type { HitFx } from "../move";

/** Paralysed for `ms`: two arcs hold whoever is hit between them, beside the
 * face, then let go. */
export const paralysed =
  (ms: number): HitFx =>
  (scene, x, y, color, shot, at) => {
    const fx = fxFor(scene),
      tones = boltTones(color);
    shot(ms, (k) => {
      const me = at?.() ?? { x, y };
      for (const side of [-1, 1])
        drawCurrent(
          fx.solid,
          currentLine(
            { x: me.x + side * 25, y: me.y - 26 },
            { x: me.x + side * 25, y: me.y + 18 },
            {
              now: fx.reduced ? 0 : k * ms,
              seed: x + side * 9,
              step: 13,
              stray: 6,
            },
          ),
          2.8,
          tones,
          fadeInOut(k, 0.1, 0.45),
        );
    });
  };
