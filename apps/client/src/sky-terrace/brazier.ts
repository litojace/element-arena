/**
 * The Sky Terrace's braziers as they stand on their daises: a stone plinth
 * and a forged iron bowl of coals. Drawn once into the terrace's atlas
 * (raid-emberwing-terrace.ts), in pieces, back to front: the whole brazier
 * cold ("body"), the heat laid over it as it burns ("coals"), then its near
 * side again over the fire's foot, cold ("rimfront") and its heat
 * ("rimfront-hot"). Both heats show at one alpha, so front and back match.
 */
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

/** All of it, cold. */
function body(ctx: Ctx) {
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
}
/** The coals and the rim, burning. */
function heat(ctx: Ctx) {
  coalBed(ctx, MOUTH, SEED, true);
  ironRim(ctx, RIM, "whole", "fire");
}
/** What stands in front of the fire's foot. */
function near(ctx: Ctx, light: IronLight) {
  if (light === "fire") nearCoals(ctx, MOUTH, SEED);
  ironRim(ctx, RIM, "front", light);
}

/** The brazier's pieces. Anchor (42, 62) is the brazier's world point. */
export function brazierPieces(piece: AddPiece) {
  const standing = (name: string, draw: (ctx: Ctx) => void) =>
    piece(name, 84, 100, 0.5, 0.62, (ctx, k) => {
      ctx.scale(k, k);
      ctx.translate(42, 62);
      draw(ctx);
    });
  standing("body", body);
  standing("rimfront", (ctx) => near(ctx, "cold"));
  standing("rimfront-hot", (ctx) => near(ctx, "fire"));
  standing("coals", heat);
}
