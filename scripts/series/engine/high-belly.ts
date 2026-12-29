/**
 * Mossloth from the side: its pale belly ends above its thighs. In the game it
 * runs down to the hem, where its short legs hide it; in the film a leg is
 * drawn up, and the pale showed under the thigh and before the foot. It lies
 * along the belly's front edge only: a raised thigh's own line covers its end,
 * where that thigh is all line, not where it goes over into the hip.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { drawingOf, withDrawing } from "./drawn-on";

const FROM_ITS_SIDE = /^rig-mossloth-(left|right)-body$/;
/** The belly in the body's own art units, the game's and the film's: as high
 *  at the top, and its lower end where the thigh begins. */
const TO_THE_HEM = '<ellipse cx="80" cy="149" rx="16" ry="22"',
  ABOVE_THE_THIGH = '<ellipse cx="85" cy="137.5" rx="10.5" ry="12"';

export const withHighBelly = (assets: readonly RigAsset[]): RigAsset[] =>
  assets.map((asset) => {
    if (!FROM_ITS_SIDE.test(asset.key)) return asset;
    const drawing = drawingOf(asset);
    if (!drawing.includes(TO_THE_HEM))
      throw new Error(`${asset.key}: its belly is drawn another way now`);
    return withDrawing(asset, drawing.replace(TO_THE_HEM, ABOVE_THE_THIGH));
  });
