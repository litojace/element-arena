import type { LegendMoments } from "./moment";
import { dot, curve, easeOutBack, OBANG } from "../legend-shapes";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";

/**
 * Arirang's landing and victory. Landing: a bojagi (patchwork wrapping
 * cloth) unfolds on the ground. Victory: white sangmo ribbons whirl behind,
 * with confetti in the five colours.
 */
export const ARIRANG: LegendMoments = {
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
          life: 1,
          size: 2 * ctx.sc,
          color: OBANG[i % 4],
          shape: "confetti",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
        });
      }
    },
    draw: (f, k) => {
      // The bojagi: a square of patches in the five colours unfolds flat on
      // the ground under the feet, its corners turning out, then fades.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 30 * s * (0.3 + 0.7 * easeOutBack(Math.min(1, k / 0.35)));
      const rot = Math.PI / 4 + k * 0.4;
      const P = (u: number, v: number) => {
        const x = (u - 0.5) * 2 * r,
          y = (v - 0.5) * 2 * r;
        return {
          x: f.x + x * Math.cos(rot) - y * Math.sin(rot),
          y: f.ground + (x * Math.sin(rot) + y * Math.cos(rot)) * flat,
        };
      };
      const n = 3;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const c = OBANG[(i * 2 + j) % 4];
          f.under
            .fillStyle(c, 0.9 * a)
            .fillPoints(
              [
                P(i / n, j / n),
                P((i + 1) / n, j / n),
                P((i + 1) / n, (j + 1) / n),
                P(i / n, (j + 1) / n),
              ],
              true,
            );
        }
      f.under
        .lineStyle(1.2 * s, 0xf2c14e, a)
        .strokePoints([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], true);
    },
  },
  win: {
    ms: 1900,
    draw: (f, k) => {
      // Three white sangmo ribbons whirl up behind in widening loops.
      const s = f.ctx.sc * 1.35;
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const n = 3;
      for (let i = 0; i < n; i++) {
        const cx = f.x + (i - 1) * 26 * s,
          cy = f.headY - (10 + (i % 2) * 12) * s - k * 10 * s,
          a0 = k * 14 + i * 2;
        f.under.lineStyle(2.4 * s, 0xffffff, 0.95 * a).strokePoints(
          curve(12, (u) => {
            const ang = a0 - u * 4.6;
            const rr = (6 + 14 * Math.min(1, k / 0.4)) * s * (0.3 + 0.7 * u);
            return {
              x: cx + Math.cos(ang) * rr,
              y: cy + Math.sin(ang) * rr * 0.4,
            };
          }),
        );
        dot(f.under, cx, cy, 2 * s, OBANG[i], a);
      }
      if (f.ctx.chance(f.ctx.ambient ? 12 : 5, f.ctx.dt) && k < 0.7)
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 60 * s,
          y: f.headY - 30 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.3,
          size: 2 * f.ctx.sc,
          color: OBANG[Math.floor(Math.random() * 3)],
          shape: "confetti",
          spin: 6,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
        });
    },
  },
};
