/**
 * Feet without toes and hands without claws: the series draws every paw as
 * one soft shape, a mitt. The game marks two toe creases on each foot, and
 * gives Mossloth's arms their hooks and Voltkit's hands two lines; the film's
 * own copy leaves them out. An arm that goes up keeps its everyday drawing:
 * the game's raised one is an open hand, with fingers and pads.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** What the film leaves out, and from which parts. */
const LEFT_OUT = [
  {
    what: "toe creases",
    part: /-leg[LR]$/,
    // The two short creases at a foot's front, as creature-design.ts writes them.
    drawn:
      /<path d="M[\d.]+ 171\.5v4\.5M[\d.]+ 171\.5v4\.5" fill="none"[^>]*\/>/g,
  },
  {
    what: "claws",
    part: /^rig-mossloth-.*-arm[LR]$/,
    // An ink line and a pale one of the same shape over it (plush/base.ts).
    drawn:
      /<path d="([^"]+)" fill="none"[^>]*\/><path d="\1" fill="none" stroke="#fff3d8"[^>]*\/>/g,
  },
  {
    what: "finger lines",
    part: /^rig-voltkit-.*-arm[LR]$/,
    drawn:
      /<path d="M[\d.]+ [\d.]+L[\d.]+ [\d.]+M[\d.]+ [\d.]+L[\d.]+ [\d.]+" fill="none"[^>]*\/>/g,
  },
] as const;

const RAISED = /-arm[LR]-raised$/;

export function withPlainPaws(assets: readonly RigAsset[]): RigAsset[] {
  const mitts = assets.filter(({ key }) => !RAISED.test(key));
  return mitts.map((asset) => {
    const left = LEFT_OUT.find(({ part }) => part.test(asset.key));
    if (!left) return asset;
    const drawing = atob(asset.url.slice(SVG.length));
    const plain = drawing.replace(left.drawn, "");
    // The view from behind has none; any other should have had them.
    if (plain === drawing && !asset.key.includes("-up-"))
      throw new Error(
        `${asset.key}: its ${left.what} are drawn another way now`,
      );
    return { ...asset, url: SVG + btoa(plain) };
  });
}
