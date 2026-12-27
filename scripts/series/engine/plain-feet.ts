/**
 * Feet without toes: the series draws every foot as one soft shape. The
 * game marks two toe creases on each; the film's own copy leaves them out.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** The two short creases at a foot's front, as creature-design.ts writes them. */
const CREASES =
  /<path d="M[\d.]+ 171\.5v4\.5M[\d.]+ 171\.5v4\.5" fill="none"[^>]*\/>/g;
const LEG = /-leg[LR]$/;

export function withPlainFeet(assets: readonly RigAsset[]): RigAsset[] {
  return assets.map((asset) => {
    if (!LEG.test(asset.key)) return asset;
    const drawing = atob(asset.url.slice(SVG.length));
    const plain = drawing.replace(CREASES, "");
    // The view from behind has none; any other should have had them.
    if (plain === drawing && !asset.key.includes("-up-"))
      throw new Error(
        `${asset.key}: its toe creases are drawn another way now`,
      );
    return { ...asset, url: SVG + btoa(plain) };
  });
}
