import type { LegendMoments } from "./moment";
import {
  TAU,
  on,
  flatRing,
  faded,
  easeOutBack,
  WA_GOLD,
  WA_SAKURA,
  chochinAt,
} from "../legend-shapes";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { collectionArrival, collectionScene } from "./scene";

/**
 * Wa no Kokoro's landing and victory. Landing: sakura petals off the ground
 * and a ring of paper lanterns that pops up round the feet. Victory: a
 * hanabi (legend-victories/willow-rain.ts).
 */
const WIN = collectionScene("wa-no-kokoro");
export const WA_NO_KOKORO: LegendMoments = {
  land: {
    ms: 1300,
    burst: (ctx, ground) => {
      // A puff of sakura petals off the ground.
      const n = ctx.ambient ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI + ((i + 0.5) / n) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * ctx.sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 90,
          life: 1,
          size: 2 * ctx.sc,
          color: i % 3 ? WA_SAKURA : 0xffffff,
          shape: "leaf",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
          sway: 2,
        });
      }
    },
    draw: (f, k) => {
      // Eight chochin pop up one after another round the feet, glowing,
      // on a ring of light that spreads and fades.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 32 * s * (0.5 + 0.5 * easeOutBack(Math.min(1, k / 0.35)));
      flatRing(f, f.x, f.ground, r, r * flat, WA_GOLD, 0.8 * a, 1.6 * s, 12);
      const n = f.ctx.ambient ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const pop = Math.min(1, Math.max(0, (k - i * 0.04) / 0.2));
        if (pop <= 0) continue;
        const ang = (i / n) * TAU + Math.PI / 2;
        const front = Math.sin(ang) > 0;
        const x = f.x + Math.cos(ang) * r,
          y = f.ground + Math.sin(ang) * r * flat - 8 * s * easeOutBack(pop);
        chochinAt(
          faded(on(f, front), a),
          x,
          y,
          s * 0.8 * Math.min(1.1, easeOutBack(pop)),
        );
      }
    },
  },
  arrive: collectionArrival("wa-no-kokoro"),
  win: { ms: WIN.ms, draw: WIN.draw },
};
