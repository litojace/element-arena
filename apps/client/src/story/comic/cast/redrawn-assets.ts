/**
 * A champion's own rig textures with something in their drawing changed for
 * a comic (its hands emptied, its yuzu singed): the same boxes and joints
 * under keys of their own, so the two looks never share a texture.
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
/** Each look's changed textures, by the key's ending. */
const made = new WeakMap<RigAsset[], Map<string, RigAsset[]>>();

const drawingOf = (a: RigAsset) => atob(a.url.slice(SVG.length));

/** One texture as `redraw` leaves its drawing, its key ending in `suffix`. */
export function redrawnAsset(
  a: RigAsset,
  suffix: string,
  redraw: (svg: string) => string,
): RigAsset {
  const key = a.key + suffix;
  artWidths.set(key, a.width);
  artOrigins.set(key, [a.originX, a.originY]);
  return { ...a, key, url: SVG + btoa(redraw(drawingOf(a))) };
}

/**
 * `champion`'s own look as `redraw` leaves each drawing, their keys ending in
 * `suffix`. Throws `unchanged` if there was nothing in any of them to redraw.
 */
export function redrawnAssets(
  champion: CharacterId,
  suffix: string,
  redraw: (svg: string) => string,
  unchanged: string,
): RigAsset[] {
  const own = rigAssets(champion);
  const known = made.get(own)?.get(suffix);
  if (known) return known;
  const assets = own.map((a) => redrawnAsset(a, suffix, redraw));
  if (assets.every(({ url }, i) => url === own[i].url))
    throw new Error(unchanged);
  followNewNames(champion, own, suffix);
  made.set(own, (made.get(own) ?? new Map()).set(suffix, assets));
  return assets;
}
