import { collectionArrival, collectionScene } from "./scene";
import type { LegendMoments } from "./moment";

/**
 * Nova Vanguard's landing and victory, the champion's own motif summoned with
 * both (epic-signature-fx.ts). Landing: light thrown from the suit. Victory:
 * armour plates lock into a winged crest (legend-victories/hero-crest.ts).
 */
export const NOVA_VANGUARD: LegendMoments = {
  summonsMotif: true,
  land: {
    ms: 0,
    still: 0.3,
    burst: (ctx, ground, sig) => {
      const { sc } = ctx;
      // Nova hero landing: a column of the suit's light behind it, a ring
      // over the ground and motes that slow in the air as they rise.
      ctx.emit({
        x: ctx.x,
        y: ground,
        vx: 0,
        vy: 0,
        life: 1,
        size: 11 * sc,
        color: sig.c,
        shape: "beam",
        glow: true,
        behind: true,
        fadeIn: 0.12,
      });
      ctx.emit({
        x: ctx.x,
        y: ground,
        vx: 0,
        vy: 0,
        life: 0.7,
        size: 12 * sc,
        color: sig.h,
        shape: "shock",
      });
      for (let i = 0; i < (ctx.ambient ? 10 : 5); i++) {
        const a = Math.PI + (i / 9) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 2 * sc,
          vx: Math.cos(a) * 150,
          vy: Math.sin(a) * 70,
          life: 0.8,
          size: 2.4 * sc,
          color: sig.h,
          to: sig.c,
          shape: "dot",
          glow: true,
          behind: true,
          drag: 3,
          grow: 0.3,
        });
      }
    },
  },
  arrive: collectionArrival("nova-vanguard"),
  win: collectionScene("nova-vanguard"),
};
