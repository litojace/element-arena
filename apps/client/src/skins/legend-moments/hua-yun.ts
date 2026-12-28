import type { LegendMoments } from "./moment";
import { TAU, easeOutBack, HUA_RED, HUA_GOLD } from "../legend-shapes";
import { collectionArrival, collectionScene } from "./scene";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";

/**
 * Hua Yun's landing and victory. Landing: a red paper-cut window flower
 * opens on the ground. Victory: a silk dance dragon chases its pearl round
 * the winner (legend-victories/silk-dragon.ts).
 */
export const HUA_YUN: LegendMoments = {
  land: {
    ms: 1300,
    burst: (ctx, ground) => {
      const n = ctx.ambient ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI + ((i + 0.5) / n) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * ctx.sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 90,
          life: 0.9,
          size: 2 * ctx.sc,
          color: i % 2 ? HUA_RED : HUA_GOLD,
          shape: "confetti",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
        });
      }
    },
    draw: (f, k) => {
      // The paper-cut: a red disc with petals cut round it and a ring of
      // holes, opening flat under the feet, then fading.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 32 * s * (0.3 + 0.7 * easeOutBack(Math.min(1, k / 0.35)));
      const rot = k * 0.6;
      f.under.fillStyle(HUA_RED, 0.9 * a);
      for (let i = 0; i < 8; i++) {
        const ang = rot + (i / 8) * TAU;
        f.under.fillEllipse(
          f.x + Math.cos(ang) * r * 0.7,
          f.ground + Math.sin(ang) * r * 0.7 * flat,
          r * 0.55,
          r * 0.55 * flat,
        );
      }
      f.under
        .fillStyle(HUA_RED, a)
        .fillEllipse(f.x, f.ground, r * 1.2, r * 1.2 * flat);
      f.under.fillStyle(0xfff0c8, 0.85 * a);
      for (let i = 0; i < 8; i++) {
        const ang = rot + ((i + 0.5) / 8) * TAU;
        f.under.fillEllipse(
          f.x + Math.cos(ang) * r * 0.42,
          f.ground + Math.sin(ang) * r * 0.42 * flat,
          r * 0.16,
          r * 0.16 * flat,
        );
      }
      f.under
        .lineStyle(1.4 * s, HUA_GOLD, a)
        .strokeEllipse(f.x, f.ground, r * 2.1, r * 2.1 * flat);
    },
  },
  arrive: collectionArrival("hua-yun"),
  win: collectionScene("hua-yun"),
};
