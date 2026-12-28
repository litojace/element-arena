/**
 * The film's own copy of the cast's parts. An arm that goes up keeps its
 * everyday drawing: the game's raised one is an open hand, with fingers and
 * pads, and nobody in the series has a thumb. The rest is the game's, its toe
 * creases and Mossloth's claws too; Pyranda's closed paws get the two finger
 * creases Voltkit's have, so an arm of the rig and one the scene bends match.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";

const SVG = "data:image/svg+xml;base64,";
const RAISED = /-arm[LR]-raised$/;

/** Pyranda's folded paws, in the body's own art units: where their round ends
 *  are, on the viewer's right from the front and facing left. */
const FOLDED = {
  down: "M106.4 143.6l5.4-.5M106.6 148.6l5.2-.8",
  side: "M77.4 146.4l5-2.4M79.4 150.8l5-1.6",
} as const;
const crease = (d: string) =>
  `<path d="${d}" fill="none" stroke="${pyrandaPolished.palette!.dark}" stroke-width="1.7" stroke-linecap="round" opacity=".55"/>`;
/** On the viewer's left the front's are mirrored, as its arm is. */
const mirrored = (art: string) =>
  `<g transform="translate(200 0) scale(-1 1)">${art}</g>`;
function creasesOf(key: string) {
  if (/^rig-pyranda-down-arm[LR]$/.test(key))
    return key.endsWith("R")
      ? crease(FOLDED.down)
      : mirrored(crease(FOLDED.down));
  return key === "rig-pyranda-left-armR" ? crease(FOLDED.side) : "";
}
/** From the front the chestnut Pyranda holds is drawn on its torso: with its paws
 *  elsewhere it would be left there like a brooch. So the film has a torso
 *  without it, under a name of its own. */
const HELD = /<g data-held="1">.*?<\/g>/s;
const NUT_ON = "rig-pyranda-down-body";
export const emptied = (key: string) => `${key}-empty`;
export const holdsNut = (key: string) => key === NUT_ON;
export function withoutNut(assets: readonly RigAsset[]): RigAsset[] {
  const asset = assets.find(({ key }) => holdsNut(key));
  if (!asset) return [];
  const drawing = atob(asset.url.slice(SVG.length));
  if (!HELD.test(drawing))
    throw new Error(`${asset.key}: its chestnut is drawn another way now`);
  return [
    {
      ...asset,
      key: emptied(asset.key),
      url: SVG + btoa(drawing.replace(HELD, "")),
    },
  ];
}
/** The end of the body's own group, inside the picture's outer one. */
const GROUP_END = "</g></g></svg>";

export const withClosedPaws = (assets: readonly RigAsset[]): RigAsset[] =>
  assets
    .filter(({ key }) => !RAISED.test(key))
    .map((asset) => {
      const creases = creasesOf(asset.key);
      if (!creases) return asset;
      const drawing = atob(asset.url.slice(SVG.length));
      if (!drawing.endsWith(GROUP_END))
        throw new Error(`${asset.key}: its drawing ends another way now`);
      const marked = drawing.slice(0, -GROUP_END.length) + creases + GROUP_END;
      return { ...asset, url: SVG + btoa(marked) };
    });
