import type { LegendMoments } from "./moment";
import { easeOutBack } from "../legend-shapes";

/**
 * The Sky Pirates' landing and victory. Landing: an anchor falls (faster as
 * it drops), bites the ground with a small rebound, a ring and a bloom of
 * dust. Victory: a treasure chest behind the captain springs open with an
 * overshoot, glows, and doubloons arc up and fall back. Both stay within a
 * step of the fighter and off the face.
 */
const LAND_MS = 1100,
  WIN_MS = 1400;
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
  win: {
    ms: WIN_MS,
    draw: (f, k) => {
      const { ctx } = f;
      const s = ctx.sc * 1.35;
      const side = f.fx > 0.3 ? -1 : 1;
      const cx = f.x + side * 26 * s,
        cy = f.ground - 2 * s;
      const a = k > 0.8 ? (1 - k) / 0.2 : 1;
      const raw = Math.min(1, Math.max(0, (k - 0.15) / 0.15));
      const open = raw > 0 ? Math.min(1.15, easeOutBack(raw)) : 0;
      const w = 11 * s,
        hgt = 8 * s;
      const g = f.under;
      // Gold glow from inside, the box, its bands and the lid tipping back.
      if (open > 0)
        g.fillStyle(
          0xffe08a,
          0.35 * Math.min(1, open) * a * (0.8 + 0.2 * Math.sin(ctx.now / 90)),
        ).fillCircle(cx, cy - hgt, 13 * s);
      g.fillStyle(0x7a4a24, a).fillRect(cx - w, cy - hgt, w * 2, hgt);
      g.lineStyle(1.2 * s, 0xe6c46a, a)
        .strokeRect(cx - w, cy - hgt, w * 2, hgt)
        .lineBetween(cx - w * 0.5, cy - hgt, cx - w * 0.5, cy)
        .lineBetween(cx + w * 0.5, cy - hgt, cx + w * 0.5, cy);
      const lidY = cy - hgt - open * 8 * s;
      g.fillStyle(0x8a5a2c, a).fillEllipse(
        cx,
        lidY,
        w * 2,
        Math.max(1, (5 - open * 3) * s + 1),
      );
      g.lineStyle(1.2 * s, 0xe6c46a, a).strokeEllipse(
        cx,
        lidY,
        w * 2,
        Math.max(1, (5 - open * 3) * s + 1),
      );
      if (raw >= 1 && k - (ctx.dt * 1000) / WIN_MS < 0.3)
        for (let i = 0; i < (ctx.ambient ? 12 : 6); i++) {
          const d = -Math.PI * (0.2 + (0.6 * i) / 11);
          ctx.emit({
            x: cx,
            y: cy - hgt,
            vx: Math.cos(d) * (60 + Math.random() * 40),
            vy: Math.sin(d) * (150 + Math.random() * 60),
            life: 1.1,
            size: 2.6 * ctx.sc,
            color: i % 3 ? 0xffd65b : 0xfff3c4,
            shape: "coin",
            spin: 8 + Math.random() * 6,
            behind: true,
            fadeIn: 0.08,
            drag: 0.6,
          });
        }
    },
  },
};
