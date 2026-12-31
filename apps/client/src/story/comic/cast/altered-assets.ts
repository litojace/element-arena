/**
 * A champion's own rig parts, some drawn another way for a comic's panel
 * (empty-hands.ts, bent-sprout.ts): textures of their own, made once a
 * champion's art, each cropped and hung as its part is unless it says.
 */
import type { CharacterId } from "@arena/shared";
import {
  artOrigins,
  artWidths,
  rigAssets,
  type RigAsset,
} from "../../../animation/assets";
import { followNewNames } from "./new-names";

const SVG = "data:image/svg+xml;base64,";

/** What changes of a part: its drawing, and its crop if that must grow. */
type Altered = Partial<Omit<RigAsset, "key" | "url">> & { svg: string };

/**
 * A champion's own look altered by `alter`, which gets each part's drawing,
 * their keys ending in `suffix`. The same look is altered once.
 */
export function alterer(
  suffix: string,
  alter: (svg: string, part: RigAsset) => Altered,
) {
  const made = new WeakMap<RigAsset[], RigAsset[]>();
  return (champion: CharacterId): RigAsset[] => {
    const own = rigAssets(champion);
    const known = made.get(own);
    if (known) return known;
    const assets = own.map((part) => {
      const { svg, ...crop } = alter(atob(part.url.slice(SVG.length)), part);
      const asset = {
        ...part,
        ...crop,
        key: part.key + suffix,
        url: SVG + btoa(svg),
      };
      artWidths.set(asset.key, asset.width);
      artOrigins.set(asset.key, [asset.originX, asset.originY]);
      return asset;
    });
    followNewNames(champion, own, suffix);
    made.set(own, assets);
    return assets;
  };
}
