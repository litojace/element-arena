import { WORLD_ART } from "../../../../packages/shared/src/world-art";

/**
 * Where an effect's ground is, in screen pixels: the champion's ground point
 * (ground.ts), which is the standard feet line lowered by its `drop` (rig
 * units; `rigGroundDrop`). Skin rings, signature floors and Awakening seals
 * lie here, on the champion's shadow and aura, never on the bare feet line:
 * Shadopus's Mythical rings floated over its shadow that way (owner, 6 Dec).
 */
export const fxGroundY = (ctx: { y: number; sc: number; drop?: number }) =>
  ctx.y + (WORLD_ART.fighterFeet + (ctx.drop ?? 0)) * ctx.sc;
