/**
 * Cindrake's wings from the front, with the root the game leaves out: there an
 * arm at rest always hides it, so the bone ends beside the body. An arm the
 * scene bends moves away, and the wing would float. The bone goes on in under
 * the torso; at rest nothing of that shows.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { cindrakePolished } from "../../../apps/client/src/champion-redesign/plush/cindrake";

const SVG = "data:image/svg+xml;base64,";
const PART = "rig-cindrake-down-wings";
/** The end of the body's own group, inside the picture's outer one. */
const GROUP_END = "</g></g></svg>";
const { accent, dark } = cindrakePolished.palette!;
/** On the viewer's right, in the body's own art units: from under the torso out
 *  to the bone's own end, and a little on, over the line round that end. */
const ROOT = {
  ...{ line: "M114 129.6Q126 128.6 135.6 124.4", over: "L138.2 122.6" },
  ...{ wide: 4, ink: 1.7 },
} as const;

const root = () => {
  const { line, over, wide, ink } = ROOT,
    stroke = (d: string, color: string, width: number) =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="butt"/>`;
  return stroke(line, dark, wide + ink * 2) + stroke(line + over, accent, wide);
};
export const withRootedWings = (assets: readonly RigAsset[]): RigAsset[] =>
  assets.map((asset) => {
    if (asset.key !== PART) return asset;
    const drawing = atob(asset.url.slice(SVG.length));
    if (!drawing.endsWith(GROUP_END))
      throw new Error(`${PART}: its drawing ends another way now`);
    const rooted =
      drawing.slice(0, -GROUP_END.length) +
      root() +
      `<g transform="translate(200 0) scale(-1 1)">${root()}</g>` +
      GROUP_END;
    return { ...asset, url: SVG + btoa(rooted) };
  });
