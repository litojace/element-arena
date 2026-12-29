/**
 * The film's own copy of the cast's parts. An arm that goes up keeps its
 * everyday drawing: the game's raised one is an open hand, with fingers and
 * pads, and nobody in the series has a thumb. The rest is the game's, its toe
 * creases and Mossloth's claws too; Pyranda's closed paws get the two finger
 * creases Voltkit's have, so an arm of the rig and one the scene bends match.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { drawnOn, mirrored } from "./drawn-on";

const RAISED = /-arm[LR]-raised$/;

/** Pyranda's folded paws, in the body's own art units: where their round ends
 *  are, on the viewer's right from the front and facing left. */
const FOLDED = {
  down: "M106.4 143.6l5.4-.5M106.6 148.6l5.2-.8",
  side: "M77.4 146.4l5-2.4M79.4 150.8l5-1.6",
} as const;
const crease = (d: string) =>
  `<path d="${d}" fill="none" stroke="${pyrandaPolished.palette!.dark}" stroke-width="1.7" stroke-linecap="round" opacity=".55"/>`;
function creasesOf(key: string) {
  if (/^rig-pyranda-down-arm[LR]$/.test(key))
    return key.endsWith("R")
      ? crease(FOLDED.down)
      : mirrored(crease(FOLDED.down));
  return key === "rig-pyranda-left-armR" ? crease(FOLDED.side) : "";
}

export const withClosedPaws = (assets: readonly RigAsset[]): RigAsset[] =>
  assets
    .filter(({ key }) => !RAISED.test(key))
    .map((asset) => {
      const creases = creasesOf(asset.key);
      return creases ? drawnOn(asset, creases) : asset;
    });
