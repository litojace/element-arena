/**
 * A champion with nothing in its hands (ComicActor.emptyHands): Duskveil
 * while its lantern hangs on a post, say, or it would have two. Its own rig
 * parts without the piece it holds, which its art marks (`data-held`,
 * creature-design.ts and creature-profile.ts), and without the light drawn
 * right behind that piece; every other part is drawn the same.
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { alterer } from "./altered-assets";

/** The held piece, and its light: a disc of the champion's shine before it. */
const HELD =
  /(?:<(?:circle|ellipse)\b[^>]*url\(#[^)]*shine\)[^>]*\/>)?<g data-held="1">[\s\S]*?<\/g>/g;

const withoutHeld = alterer("~empty-handed", (svg) => ({
  svg: svg.replace(HELD, ""),
}));

/** The champion's own look, empty-handed: every facing's textures. */
export function emptyHandedAssets(champion: CharacterId): RigAsset[] {
  const own = rigAssets(champion);
  const assets = withoutHeld(own);
  if (assets.every(({ url }, i) => url === own[i].url))
    throw new Error(`empty-hands: ${champion}'s art marks nothing it holds`);
  return assets;
}
