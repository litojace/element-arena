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
import { redrawnAssets } from "./redrawn-assets";

/** After a texture's key: the part without its held piece. */
const EMPTY = "~empty-handed";
/**
 * The held piece, and its light before it: a disc of the champion's shine, or
 * one marked as light, maybe with the cord the piece hangs by after it. A
 * mallet's head is marked apart from its handle (art/held-piece.ts): it goes
 * too.
 */
const HELD =
  /(?:<(?:circle|ellipse)\b[^>]*(?:url\(#[^)]*shine\)|data-light="1")[^>]*\/>(<path\b[^>]*\/>)?)?<g data-held="(?:1|head)">[\s\S]*?<\/g>/g;

/** The champion's own look, empty-handed: every facing's textures. */
export const emptyHandedAssets = (champion: CharacterId): RigAsset[] =>
  redrawnAssets(
    rigAssets(champion),
    EMPTY,
    (svg) => svg.replace(HELD, "$1"),
    `empty-hands: ${champion}'s art marks nothing it holds`,
  );
