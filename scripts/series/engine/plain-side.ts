/**
 * Mossloth from the side: its own brown all over. In the game a pale belly
 * runs down to the hem there, where its short legs hide it; in the film a leg
 * is drawn up and an arm is lifted, and the pale showed at the hip as a round
 * patch (the owner, 28 Dec). From the front its belly is as pale as ever.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { drawingOf, withDrawing } from "./drawn-on";

const FROM_ITS_SIDE = /^rig-mossloth-(left|right)-body$/;
/** The belly there, in the body's own art units. */
const BELLY = /<ellipse cx="80" cy="149" rx="16" ry="22"[^>]*\/>/;

export const withPlainSide = (assets: readonly RigAsset[]): RigAsset[] =>
  assets.map((asset) => {
    if (!FROM_ITS_SIDE.test(asset.key)) return asset;
    const drawing = drawingOf(asset);
    if (!BELLY.test(drawing))
      throw new Error(`${asset.key}: its belly is drawn another way now`);
    return withDrawing(asset, drawing.replace(BELLY, ""));
  });
