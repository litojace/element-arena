/**
 * A champion with nothing in its hands (ComicActor.emptyHands): Duskveil
 * while its lantern hangs on a post, say, or it would have two. Its own rig
 * parts without the piece it holds, which its art marks (`data-held`,
 * creature-design.ts and creature-profile.ts), and without the light drawn
 * right behind that piece; every other part is the same texture.
 */
import type { CharacterId } from "@arena/shared";
import {
  artOrigins,
  artWidths,
  rigAssets,
  type RigAsset,
} from "../../../animation/assets";

import { renameEmpty } from "../../../animation/empty-art";
import { renameMirrored } from "../../../animation/mirrored-art";

/** After a texture's key: the part without its held piece. */
const EMPTY = "~empty-handed";
const SVG = "data:image/svg+xml;base64,";
/** The held piece, and its light: a disc of the champion's shine before it. */
const HELD =
  /(?:<(?:circle|ellipse)\b[^>]*url\(#[^)]*shine\)[^>]*\/>)?<g data-held="1">[\s\S]*?<\/g>/g;

const made = new WeakMap<RigAsset[], RigAsset[]>();

/** A part with nothing in its hands, under a name of its own; `foundHeld` is
 *  told of each piece it held. */
export function emptied(a: RigAsset, foundHeld?: () => void): RigAsset {
  const svg = atob(a.url.slice(SVG.length)).replace(HELD, () => {
    foundHeld?.();
    return "";
  });
  const key = a.key + EMPTY;
  artWidths.set(key, a.width);
  artOrigins.set(key, [a.originX, a.originY]);
  return { ...a, key, url: SVG + btoa(svg) };
}

/** The champion's own look, empty-handed: every facing's textures. */
export function emptyHandedAssets(champion: CharacterId): RigAsset[] {
  const own = rigAssets(champion);
  const known = made.get(own);
  if (known) return known;
  let held = 0;
  const assets = own.map((a) => emptied(a, () => held++));
  if (!held)
    throw new Error(`empty-hands: ${champion}'s art marks nothing it holds`);
  const renamed = (key: string) => key + EMPTY,
    ownLook = (key: string) =>
      key.startsWith(`rig-${champion}-`) && !key.includes("~");
  renameMirrored(own, renamed);
  renameEmpty(ownLook, renamed);
  made.set(own, assets);
  return assets;
}
