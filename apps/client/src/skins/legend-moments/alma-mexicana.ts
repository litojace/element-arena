import type { LegendMoments } from "./moment";
import {
  TAU,
  on,
  easeOutBack,
  MEX_MARIGOLD,
  MEX_PINK,
  MEX_FIESTA,
  marigoldAt,
} from "../legend-shapes";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { collectionArrival, collectionScene } from "./scene";

/**
 * Alma Mexicana's landing and victory. Landing: a ring of marigolds blooms
 * round the feet. Victory: papel picado on a line over the head
 * (legend-victories/paper-flags.ts), as confetti falls.
 */
const WIN = collectionScene("alma-mexicana");
export const ALMA_MEXICANA: LegendMoments = {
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
          color: i % 3 ? MEX_MARIGOLD : MEX_PINK,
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
      // Marigolds bloom one after another in a ring round the feet.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 30 * s * (0.5 + 0.5 * easeOutBack(Math.min(1, k / 0.35)));
      const n = f.ctx.ambient ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const bloom = Math.min(1, Math.max(0, (k - i * 0.03) / 0.2));
        if (bloom <= 0) continue;
        const ang = (i / n) * TAU + Math.PI / 2;
        marigoldAt(
          on(f, Math.sin(ang) > 0),
          f.x + Math.cos(ang) * r,
          f.ground + Math.sin(ang) * r * flat,
          4 * s * Math.min(1.1, easeOutBack(bloom)),
          a,
        );
      }
    },
  },
  arrive: collectionArrival("alma-mexicana"),
  win: {
    ms: WIN.ms,
    draw: (f, k) => {
      WIN.draw(f, k);
      const s = f.ctx.sc * 1.35;
      if (f.ctx.chance(f.ctx.ambient ? 12 : 5, f.ctx.dt) && k < 0.7)
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 60 * s,
          y: f.headY - 24 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.3,
          size: 2 * f.ctx.sc,
          color: MEX_FIESTA[Math.floor(Math.random() * 6)],
          shape: "confetti",
          spin: 6,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
        });
    },
  },
};
