import { collectionArrival, collectionScene } from "./scene";
import type { LegendMoments } from "./moment";
import { TAU, easeOutBack, SAND, SUN_GOLD, SUN_LAPIS } from "../legend-shapes";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";

/**
 * Sun Dynasty's landing and victory. Landing: a mosaic sun of twelve gold
 * and lapis rays opens on the ground under the feet, a lapis heart in a gold
 * rim. Victory: a winged sun opens its inlaid feathers behind the champion
 * (legend-victories/winged-sun.ts).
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
  arrive: collectionArrival("sun-dynasty"),
  win: collectionScene("sun-dynasty"),
};
