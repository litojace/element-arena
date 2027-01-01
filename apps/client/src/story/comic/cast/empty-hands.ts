/**
 * A champion with nothing in its hands (ComicActor.emptyHands): Duskveil
 * while its lantern hangs on a post, say, or it would have two. Its own rig
 * parts without the piece it holds, which its art marks (`data-held`,
 * creature-design.ts and creature-profile.ts), and without the light drawn
 * right behind that piece; every other part is the same texture.
 */
import type { CharacterId } from "@arena/shared";
import type { RigAsset } from "../../../animation/assets";
import { redrawnAsset, redrawnAssets } from "./redrawn-assets";

/** After a texture's key: the part without its held piece. */
const EMPTY = "~empty-handed";
/** Each held piece (a mallet's handle, and its head), and its light: a disc of
 *  the champion's shine before it. */
const HELD =
  /(?:<(?:circle|ellipse)\b[^>]*url\(#[^)]*shine\)[^>]*\/>)?<g data-held="[^"]*">[\s\S]*?<\/g>/g;
const letGo = (svg: string) => svg.replace(HELD, "");
/** A part with nothing in its hands, under a name of its own. */
export const emptied = (a: RigAsset): RigAsset => redrawnAsset(a, EMPTY, letGo);

/** The champion's own look, empty-handed: every facing's textures. */
export const emptyHandedAssets = (champion: CharacterId): RigAsset[] =>
  redrawnAssets(
    champion,
    EMPTY,
    letGo,
    `empty-hands: ${champion}'s art marks nothing it holds`,
  );
