/**
 * The film's own glider wings from the front: the game's, their roots run on
 * under the torso. In the game a scarf always covers where they are cut off; in
 * the film's close shots it lifts with the head, and that end would show.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
const KEY = "rig-voltkit-down-wings";
/** Its root as the game cuts it, up from its lower corner; and straight on
 *  under the torso instead. */
const CUT_OFF = "Q120 131 126 121Z",
  RUNS_ON = "L112 141L112 119.6L126 121Z";

/** The parts of one champion, its wings' roots under its torso. */
export const withRootedWings = (parts: readonly RigAsset[]) =>
  parts.map((asset) => {
    if (asset.key !== KEY) return asset;
    const own = atob(asset.url.slice(SVG.length));
    if (!own.includes(CUT_OFF))
      throw new Error(`${KEY}: its wings are drawn another way now`);
    return { ...asset, url: SVG + btoa(own.replaceAll(CUT_OFF, RUNS_ON)) };
  });
