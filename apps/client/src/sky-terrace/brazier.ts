/**
 * The Sky Terrace's braziers as they stand on their daises: a stone plinth
 * and wrought iron holding coals. Drawn once into the terrace's atlas
 * (raid-emberwing-terrace.ts), in pieces, back to front: the whole brazier
 * cold ("body"), the heat laid over it as it burns ("coals"), then its near
 * side again over the fire's foot, cold ("rimfront") and its heat
 * ("rimfront-hot"). Both heats show at one alpha, so front and back match.
 */
import { basketDepth, straps } from "./basket";
import { bronzeCollar, ironBowl } from "./bowl";
import { coalBed, nearCoals } from "./coals";
import { ironRim, type IronLight, type Rim } from "./iron";
import type { AddPiece, Ctx } from "./kit";
import { plinth } from "./plinth";

/** The brazier bowl's rim (relative to the brazier's world point). */
export const RIM: Rim = {
  y: -16,
  rx: 32,
  ry: 11.6,
  irx: 25.5,
  iry: 8.2,
  thick: 4.4,
};
const MOUTH = { y: RIM.y + 0.6, rx: RIM.irx, ry: RIM.iry };
const SEED = 33;

interface Look {
  body: (ctx: Ctx) => void;
  heat: (ctx: Ctx) => void;
  near: (ctx: Ctx, light: IronLight) => void;
}
/** A: a forged bowl, deep under a thick riveted rim. */
const bowl: Look = {
  body(ctx) {
    plinth(ctx, {
      cap: { y: 13, w: 16 },
      shaft: { y: 23.5, w: 14.5 },
      foot: { y: 24, w: 22 },
      floor: { y: 28.5, w: 22 },
      seed: SEED,
    });
    ironBowl(ctx, RIM, { y: 11, w: 10 });
    bronzeCollar(ctx, 9.6, 12);
    coalBed(ctx, MOUTH, SEED, false);
    ironRim(ctx, RIM, "whole", "cold");
  },
  heat(ctx) {
    coalBed(ctx, MOUTH, SEED, true);
    ironRim(ctx, RIM, "whole", "fire");
  },
  near(ctx, light) {
    if (light === "fire") nearCoals(ctx, MOUTH, SEED);
    ironRim(ctx, RIM, "front", light);
  },
};
/** B: a fire basket, its straps rising past the rim into claws. */
const RING = { y: 9, w: 12 };
const BASKET_RIM: Rim = { ...RIM, irx: 28, iry: 9.6, thick: 2.6 };
const basketOf = (ctx: Ctx, light: IronLight) => {
  const hot = light === "fire";
  straps(ctx, RIM, RING, "back", hot);
  basketDepth(ctx, RIM, RING, hot);
  coalBed(ctx, MOUTH, SEED, hot);
  ironRim(ctx, BASKET_RIM, "whole", light);
  straps(ctx, RIM, RING, "front", hot);
  bronzeCollar(ctx, RING.y + 0.6, RING.w + 1.5);
};
const basket: Look = {
  body(ctx) {
    plinth(ctx, {
      cap: { y: 14, w: 16 },
      shaft: { y: 23.5, w: 14.5 },
      foot: { y: 24, w: 22 },
      floor: { y: 28.5, w: 22 },
      seed: SEED,
    });
    basketOf(ctx, "cold");
  },
  heat: (ctx) => basketOf(ctx, "fire"),
  near(ctx, light) {
    if (light === "fire") nearCoals(ctx, MOUTH, SEED);
    ironRim(ctx, BASKET_RIM, "front", light);
    straps(ctx, RIM, RING, "front", light === "fire");
    bronzeCollar(ctx, RING.y + 0.6, RING.w + 1.5);
  },
};
const LOOK: Look = (globalThis as any).__brazierLook === "b" ? basket : bowl;

/** The brazier's pieces. Anchor (42, 62) is the brazier's world point. */
export function brazierPieces(piece: AddPiece) {
  const standing = (name: string, draw: (ctx: Ctx) => void) =>
    piece(name, 84, 100, 0.5, 0.62, (ctx, k) => {
      ctx.scale(k, k);
      ctx.translate(42, 62);
      draw(ctx);
    });
  standing("body", LOOK.body);
  standing("rimfront", (ctx) => LOOK.near(ctx, "cold"));
  standing("rimfront-hot", (ctx) => LOOK.near(ctx, "fire"));
  standing("coals", LOOK.heat);
}
