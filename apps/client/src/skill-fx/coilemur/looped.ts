import { fadeInOut } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { boltTones, drawCurrent } from "../../fx-bits/current";
import { hash, TAU } from "../../fx-kits";
import type { HitFx } from "../move";

/** The current goes round whoever is hit like wire round a core: `turns`
 * loops, the near half of each. */
export const looped =
  (ms: number, turns: number): HitFx =>
  (scene, x, y, color, shot, at) => {
    const fx = fxFor(scene),
      tones = boltTones(color);
    shot(ms, (k) => {
      const me = at?.() ?? { x, y },
        now = fx.reduced ? 0 : k * ms,
        alpha = fadeInOut(k, 0.12, 0.5);
      for (let t = 0; t < turns; t++) {
        const n = 8,
          cy = me.y + 8 - t * 13,
          line = Array.from({ length: n + 1 }, (_, i) => {
            const a = (i / n) * Math.PI,
              s = t * 11 + i * 5.3,
              crawl = Math.sin(now / 70 + hash(s) * TAU) * 2.4,
              kink = (i % 2 ? 1 : -1) * 2.6 + crawl;
            return {
              x: me.x + Math.cos(a) * 25,
              y: cy + Math.sin(a) * 9 + (i === 0 || i === n ? 0 : kink),
            };
          });
        drawCurrent(fx.solid, line, 2.4, tones, alpha);
      }
    });
  };
