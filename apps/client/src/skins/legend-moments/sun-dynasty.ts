import type { LegendMoments } from "./moment";
import {
  TAU,
  faded,
  easeOutBack,
  SAND,
  SUN_GOLD,
  SUN_LAPIS,
} from "../legend-shapes";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";

/**
 * Sun Dynasty's landing and victory. Landing: a mosaic sun of twelve gold
 * and lapis rays opens on the ground under the feet, a lapis heart in a gold
 * rim. Victory: a sun rises behind the champion, its rays fanning out as
 * gold falcon wings unfold either side of it.
 */
export const SUN_DYNASTY: LegendMoments = {
  land: {
    ms: 1300,
    burst: (ctx, ground) => {
      const { sc } = ctx;
      // Gold sand thrown up off the mosaic.
      for (let i = 0; i < (ctx.ambient ? 10 : 5); i++) {
        const ang = Math.PI + ((i + 0.5) / (ctx.ambient ? 10 : 5)) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 3 * sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 80,
          life: 0.8,
          size: 1.8 * sc,
          color: i % 2 ? SUN_GOLD : SAND,
          shape: "dot",
          behind: true,
          drag: 3,
          fadeIn: 0.05,
        });
      }
    },
    draw: (f, k) => {
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      const flat = ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 34 * s * (0.4 + 0.6 * easeOutBack(Math.min(1, k / 0.3)));
      const rot = k * 0.5;
      for (const [c, off] of [
        [SUN_GOLD, 0],
        [SUN_LAPIS, Math.PI / 12],
      ] as const) {
        f.under.fillStyle(c, 0.9 * a);
        for (let i = 0; i < 6; i++) {
          const ang = rot + off + (i / 6) * TAU;
          f.under.fillTriangle(
            f.x + Math.cos(ang - 0.18) * r * 0.55,
            f.ground + Math.sin(ang - 0.18) * r * 0.55 * flat,
            f.x + Math.cos(ang + 0.18) * r * 0.55,
            f.ground + Math.sin(ang + 0.18) * r * 0.55 * flat,
            f.x + Math.cos(ang) * r * 1.25,
            f.ground + Math.sin(ang) * r * 1.25 * flat,
          );
        }
      }
      f.under
        .fillStyle(SUN_GOLD, a)
        .fillEllipse(f.x, f.ground, r * 1.2, r * 1.2 * flat);
      f.under
        .fillStyle(SUN_LAPIS, a)
        .fillEllipse(f.x, f.ground, r * 0.7, r * 0.7 * flat);
      f.under
        .lineStyle(1.4 * s, 0xfff3a8, a)
        .strokeEllipse(f.x, f.ground, r * 1.2, r * 1.2 * flat);
    },
  },
  win: {
    ms: 1900,
    draw: (f, k) => {
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const g = faded(f.under, a);
      const rise = easeOutBack(Math.min(1, k / 0.4));
      const x = f.x,
        y = f.body - rise * (f.body - (f.headY - 18 * s));
      // The rays fan out round it.
      const n = ctx.ambient ? 12 : 8,
        reach = (14 + 14 * Math.min(1, k / 0.5)) * s;
      g.fillStyle(0xffd84a, 0.5);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + k * 0.6;
        g.fillTriangle(
          x + Math.cos(ang - 0.1) * 10 * s,
          y + Math.sin(ang - 0.1) * 10 * s,
          x + Math.cos(ang + 0.1) * 10 * s,
          y + Math.sin(ang + 0.1) * 10 * s,
          x + Math.cos(ang) * reach,
          y + Math.sin(ang) * reach,
        );
      }
      // Gold falcon wings unfold either side.
      const open = Math.min(1, Math.max(0, (k - 0.25) / 0.35));
      for (const side of [-1, 1]) {
        g.fillStyle(SUN_GOLD, 1).fillTriangle(
          x + side * 9 * s,
          y - 2 * s,
          x + side * (10 + 30 * open) * s,
          y - (4 + 8 * open) * s,
          x + side * (10 + 22 * open) * s,
          y + 5 * s,
        );
        g.fillStyle(SUN_LAPIS, 1).fillTriangle(
          x + side * 9 * s,
          y + 2 * s,
          x + side * (10 + 18 * open) * s,
          y - 2 * open * s,
          x + side * (10 + 12 * open) * s,
          y + 7 * s,
        );
      }
      g.fillStyle(0xff8a1f, 1).fillCircle(x, y, 10 * s);
      g.fillStyle(0xfff3a8, 0.9).fillCircle(x - 3 * s, y - 3 * s, 3 * s);
    },
  },
};
