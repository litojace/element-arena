/**
 * A champion without what it carries on its head (ComicActor.bareHead):
 * Sunbara, whose yuzu lies on somebody else's. Its own rig parts, the one
 * over its head (the crest's, `flame`) left empty.
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { alterer } from "./altered-assets";

const ON_ITS_HEAD = /-flame$/;

const withoutIt = alterer("~bare-headed", (svg, { key }) => ({
  svg: ON_ITS_HEAD.test(key)
    ? svg.replace(/(<svg\b[^>]*>)[\s\S]*(<\/svg>)/, "$1$2")
    : svg,
}));

/** The champion's own look, bare-headed: every facing's textures. */
export function bareHeadedAssets(champion: CharacterId): RigAsset[] {
  const own = rigAssets(champion);
  const assets = withoutIt(champion);
  if (assets.every(({ url }, i) => url === own[i].url))
    throw new Error(`bare-head: ${champion}'s rig has nothing on its head`);
  return assets;
}
