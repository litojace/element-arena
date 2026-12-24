import { collectionScene } from "./scene";
import type { LegendMoments } from "./moment";

/**
 * The Sky Pirates' landing and victory. Landing: an anchor falls (faster as
 * it drops), bites the ground with a small rebound, a ring and a bloom of
 * dust. Victory: a treasure chest behind the captain springs open with an
 * overshoot, glows, and doubloons arc up and fall back. Both stay within a
 * step of the fighter and off the face.
 */
const LAND_MS = 1100;
export const SKY_PIRATES: LegendMoments = {
  land: {
    ms: LAND_MS,
    draw: (f, k) => {
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      const side = f.fx > 0.3 ? -1 : 1;
      const ax = f.x + side * 30 * s;
      const drop = 0.25;
      const fall = Math.min(1, k / drop);
      const rebound =
        k > drop && k < drop + 0.14
          ? Math.sin(((k - drop) / 0.14) * Math.PI) * 4 * s
          : 0;
      const ay = f.ground - 90 * s * (1 - fall * fall) - rebound;
      const a = k > 0.75 ? (1 - k) / 0.25 : 1;
      const g = f.under;
      // The chain up out of sight, the shank, the stock and the flukes.
      g.lineStyle(1.4 * s, 0x8a8a8a, 0.9 * a).lineBetween(
        ax,
        ay - 40 * s,
        ax,
        ay - 22 * s,
      );
      g.lineStyle(3.4 * s, 0x5a6a7a, a)
        .lineBetween(ax, ay - 22 * s, ax, ay - 2 * s)
        .lineBetween(ax - 7 * s, ay - 17 * s, ax + 7 * s, ay - 17 * s);
      g.beginPath()
        .arc(ax, ay - 8 * s, 9 * s, 0.25, Math.PI - 0.25)
        .strokePath();
      g.lineStyle(1.6 * s, 0xe6c46a, a).strokeCircle(ax, ay - 24 * s, 2.4 * s);
      if (k >= drop && k - (ctx.dt * 1000) / LAND_MS < drop) {
        ctx.emit({
          x: ax,
          y: f.ground,
          vx: 0,
          vy: 0,
          life: 0.6,
          size: 10 * ctx.sc,
          color: 0xe6c46a,
          shape: "shock",
        });
        for (let i = 0; i < (ctx.ambient ? 7 : 4); i++) {
          const d = Math.PI + ((i + 0.5) / (ctx.ambient ? 7 : 4)) * Math.PI;
          ctx.emit({
            x: ax,
            y: f.ground - 2 * ctx.sc,
            vx: Math.cos(d) * 120,
            vy: Math.sin(d) * 40,
            life: 0.8,
            size: 1.6 * ctx.sc,
            color: 0xe8dcc4,
            to: 0xf8f4ec,
            shape: "puff",
            behind: true,
            drag: 4,
            grow: 1.3,
            fadeIn: 0.1,
            sway: 1.5,
          });
        }
      }
    },
  },
  win: collectionScene("sky-pirates"),
};
