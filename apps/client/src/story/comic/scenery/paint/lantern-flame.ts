/**
 * The light of a paper lantern lit from inside: the festival's wishes and
 * the oldest one on the wall share it.
 */
import { bloom, type Ctx } from "./brush";
import { PEAKS } from "./peaks-light";

/** The flame in a lantern hung at the picture's top: over what is painted. */
export function flameWithin(c: Ctx, x: number) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  // The flame stands low in it: the paper is brightest just over it.
  bloom(c, x, 150, 150, 190, PEAKS.flame, 0.62);
  bloom(c, x, 178, 84, 104, PEAKS.lava, 0.6);
  bloom(c, x, 186, 46, 62, PEAKS.lavaCore, 0.9);
  c.restore();
}
