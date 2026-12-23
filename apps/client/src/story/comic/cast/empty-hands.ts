/**
 * A champion with nothing in its hands (ComicActor.emptyHands): Duskveil
 * while its lantern hangs on a post, say, or it would have two. Its own rig
 * parts without the piece it holds, which its art marks (`data-held`,
 * creature-design.ts and creature-profile.ts), and without the light drawn
 * right behind that piece (the cord it hangs by stays); every other part is
 * the same texture.
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { drawingOf, redrawnAssets } from "./redrawn-assets";

/** After a texture's key: the part without its held piece. */
const EMPTY = "~empty-handed";
/**
 * The held piece, and its light before it: a disc of the champion's shine, or
 * one marked as light, maybe with the cord the piece hangs by after it.
 */
const HELD =
  /(?:<(?:circle|ellipse)\b[^>]*(?:url\(#[^)]*shine\)|data-light="1")[^>]*\/>(<path\b[^>]*\/>)?)?<g data-held="1">[\s\S]*?<\/g>/g;

/** The champion's own look, empty-handed: every facing's textures. */
export const emptyHandedAssets = (champion: CharacterId): RigAsset[] =>
  redrawnAssets(
    rigAssets(champion),
    EMPTY,
    (svg) => svg.replace(HELD, "$1"),
    `empty-hands: ${champion}'s art marks nothing it holds`,
  );

/** Whether each look's art holds something: asked of every pose. */
const holding = new WeakMap<RigAsset[], boolean>();

/** Whether the champion's own look has anything in its hands to put away. */
export function holdsSomething(champion: CharacterId): boolean {
  const own = rigAssets(champion);
  let holds = holding.get(own);
  if (holds === undefined) {
    holds = own.some((a) => drawingOf(a).includes('data-held="1"'));
    holding.set(own, holds);
  }
  return holds;
}
