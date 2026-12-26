import { collectionArrival, collectionScene } from "./scene";
import type { LegendMoments } from "./moment";
import { easeOutBack, drumSun } from "../legend-shapes";

/**
 * Hồn Việt's landing and victory. Landing: the face of a Đông Sơn bronze
 * drum (its 14-ray sun inside rings) lights up on the ground under the feet,
 * spreads and fades, with a burst of petals. Victory: the pavilion of
 * the water puppets rises out of its pond (legend-victories/
 * water-pavilion.ts).
 */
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
  arrive: collectionArrival("hon-viet"),
  win: collectionScene("hon-viet"),
};
