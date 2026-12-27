import type { LegendMoments } from "./moment";
import { easeOutBack, starPts } from "../legend-shapes";
import { collectionArrival, collectionScene } from "./scene";

/**
 * Stars & Stripes' landing and victory. Landing: a pink terrazzo star with a
 * gold rim lights up under the feet like one on the Walk of Fame, as two
 * spotlights sweep across behind. Victory: fireworks in red, white and blue
 * (legend-victories/star-shells.ts).
 */
export const STARS_STRIPES: LegendMoments = {
  land: {
    ms: 1300,
    draw: (f, k) => {
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const grow = 0.4 + 0.6 * easeOutBack(Math.min(1, k / 0.3));
      f.under
        .fillStyle(0xe8a0b0, 0.9 * a)
        .fillPoints(starPts(f.x, f.ground, 30 * s * grow, 0.32), true);
      f.under
        .lineStyle(2 * s, 0xf2c14e, a)
        .strokePoints(starPts(f.x, f.ground, 30 * s * grow, 0.32), true);
      for (const side of [-1, 1]) {
        const ang = -Math.PI / 2 + side * (0.5 - Math.sin(k * Math.PI) * 0.4);
        const len = 90 * s;
        const bx = f.x + side * 40 * s,
          by = f.ground;
        const tx = bx + Math.cos(ang) * len,
          ty = by + Math.sin(ang) * len;
        f.under
          .fillStyle(0xfff6d0, 0.18 * a)
          .fillTriangle(bx, by, tx - 10 * s, ty, tx + 10 * s, ty);
      }
    },
  },
  arrive: collectionArrival("stars-stripes"),
  win: collectionScene("stars-stripes"),
};
