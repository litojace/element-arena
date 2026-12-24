import type { LegendMoments } from "./moment";
import { TAU, dot, easeOutBack, HUA_RED, HUA_GOLD } from "../legend-shapes";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";

/**
 * Hua Yun's landing and victory. Landing: a red paper-cut window flower
 * opens on the ground. Victory: a golden silk dragon weaves up behind as red
 * and gold sparks fall.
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
  win: {
    ms: 1900,
    draw: (f, k) => {
      // The silk dragon: a chain of gold scales with a red head weaves up
      // behind the champion in an S, then curls round over its head.
      const s = f.ctx.sc * 1.35;
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const n = f.ctx.ambient ? 12 : 8;
      const head = Math.min(1, k / 0.6);
      for (let i = n - 1; i >= 0; i--) {
        const u = Math.max(0, head - i * 0.06);
        const x = f.x + Math.sin(u * 7 + k * 4) * 26 * s,
          y = f.body - u * (f.body - (f.headY - 30 * s));
        dot(
          f.under,
          x,
          y,
          (i === 0 ? 5.4 : 4.2 - (i / n) * 1.6) * s,
          i === 0 ? HUA_RED : HUA_GOLD,
          a,
        );
      }
      if (f.ctx.chance(f.ctx.ambient ? 12 : 5, f.ctx.dt) && k < 0.7)
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 60 * s,
          y: f.headY - 30 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.2,
          size: 1.8 * f.ctx.sc,
          color: Math.random() < 0.5 ? HUA_RED : HUA_GOLD,
          shape: "spark",
          glow: true,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
        });
    },
  },
};
