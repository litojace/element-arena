import type { LegendMoments } from "./moment";
import { faded, easeOutBack, lanternAt, drumSun } from "../legend-shapes";

/**
 * Hồn Việt's landing and victory. Landing: the face of a Đông Sơn bronze
 * drum (its 14-ray sun inside rings) lights up on the ground under the feet,
 * spreads and fades, with a burst of petals. Victory: three paper lanterns
 * rise one after another behind the champion, swaying, as petals fall.
 */
const WIN_MS = 1800;
export const HON_VIET: LegendMoments = {
  land: {
    ms: 1200,
    burst: (ctx, ground) => {
      const { sc } = ctx;
      // A burst of mai and đào petals off the drum.
      for (let i = 0; i < (ctx.ambient ? 10 : 5); i++) {
        const ang = Math.PI + ((i + 0.5) / (ctx.ambient ? 10 : 5)) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * sc,
          vx: Math.cos(ang) * 120,
          vy: Math.sin(ang) * 90,
          life: 1,
          size: 2 * sc,
          color: i % 2 ? 0xffd84a : 0xff6a5a,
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
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      const grow = 0.3 + 0.7 * easeOutBack(Math.min(1, k / 0.35));
      const a = k < 0.6 ? 1 : (1 - k) / 0.4;
      const r = 34 * s * grow;
      f.under
        .lineStyle(2.4 * s, 0xf2c14e, 0.9 * a)
        .strokeEllipse(f.x, f.ground, r * 2, r * 0.64);
      f.under
        .lineStyle(1.2 * s, 0xf2c14e, 0.7 * a)
        .strokeEllipse(f.x, f.ground, r * 1.6, r * 0.5);
      f.under
        .lineStyle(1.6 * s, 0xf2c14e, 0.8 * a)
        .strokeEllipse(f.x, f.ground, r * 1.1, r * 0.35);
      drumSun(f.under, f.x, f.ground, r * 0.45, 0xffd84a, a, 0.32);
    },
  },
  win: {
    ms: WIN_MS,
    draw: (f, k) => {
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, Math.min(1, (k - i * 0.15) / 0.7));
        if (u <= 0) continue;
        const a = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1;
        const x = f.x + (i - 1) * 22 * s + Math.sin(u * 6 + i) * 3 * s;
        // They fade out under the winner's health bar.
        const y = f.body - u * u * 58 * s;
        const g = faded(f.under, a);
        lanternAt(g, x, y, 0.9 * s, i === 1 ? 0xffb347 : 0xe8322a, 0xffd27a);
      }
      if (
        k - (ctx.dt * 1000) / WIN_MS < 0.3 &&
        ctx.chance(ctx.ambient ? 12 : 5, ctx.dt)
      )
        ctx.emit({
          x: f.x + (Math.random() - 0.5) * 50 * s,
          y: f.headY - 20 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.3,
          size: 2 * ctx.sc,
          color: Math.random() < 0.5 ? 0xffd84a : 0xff7a8a,
          shape: "leaf",
          spin: 6,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
          sway: 3,
        });
    },
  },
};
