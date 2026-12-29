/** The game's drawing of a part, with something of the film's laid on it. */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** The end of the body's own group, inside the picture's outer one. */
const GROUP_END = "</g></g></svg>";

export const drawingOf = ({ url }: RigAsset) => atob(url.slice(SVG.length));
export const withDrawing = (asset: RigAsset, drawing: string): RigAsset => ({
  ...asset,
  url: SVG + btoa(drawing),
});
/** On the viewer's left the front's are mirrored, as its arm is. */
export const mirrored = (art: string) =>
  `<g transform="translate(200 0) scale(-1 1)">${art}</g>`;
/** `art` over the whole part, in the body's own art units. */
export function drawnOn(asset: RigAsset, art: string): RigAsset {
  const drawing = drawingOf(asset);
  if (!drawing.endsWith(GROUP_END))
    throw new Error(`${asset.key}: its drawing ends another way now`);
  return withDrawing(
    asset,
    drawing.slice(0, -GROUP_END.length) + art + GROUP_END,
  );
}
