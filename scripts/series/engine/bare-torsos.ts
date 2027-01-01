/**
 * The torsos from the side with no belly on them: the flank a near thigh
 * covers and goes over into (props/soft-leg.ts).
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { drawingOf, withDrawing } from "./drawn-on";

const FROM_ITS_SIDE = /^rig-.+-(left|right)-body$/;
/** All that is painted on a torso under the shade its head throws on it. */
const BELLY =
  /(<g clip-path="[^"]*" stroke="none">)(.*?)(?=<path d="M50 98H150V136H50Z")/s;

/** Its name among the pictures. */
export const bareKey = (key: string) => `${key}-bare`;

export const bareTorsos = (assets: readonly RigAsset[]): RigAsset[] =>
  assets
    .filter(({ key }) => FROM_ITS_SIDE.test(key))
    .map((asset) => {
      const drawing = drawingOf(asset);
      if (!BELLY.test(drawing))
        throw new Error(`${asset.key}: its belly is drawn another way now`);
      return {
        ...withDrawing(asset, drawing.replace(BELLY, "$1")),
        key: bareKey(asset.key),
      };
    });
