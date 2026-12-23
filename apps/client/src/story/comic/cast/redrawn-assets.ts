/**
 * A champion's own rig textures with something in their drawing changed for
 * a comic (its hands emptied, its yuzu singed): the same boxes and joints
 * under keys of their own, so the two looks never share a texture.
 */
import {
  artOrigins,
  artWidths,
  type RigAsset,
} from "../../../animation/assets";

const SVG = "data:image/svg+xml;base64,";
/** A texture's drawing. */
export const drawingOf = (a: RigAsset) => atob(a.url.slice(SVG.length));
/** Each look's changed textures, by the key's ending. */
const made = new WeakMap<RigAsset[], Map<string, RigAsset[]>>();

/**
 * `own` as `redraw` leaves each drawing, their keys ending in `suffix`.
 * Throws `unchanged` if there was nothing in any of them to redraw.
 */
export function redrawnAssets(
  own: RigAsset[],
  suffix: string,
  redraw: (svg: string) => string,
  unchanged: string,
): RigAsset[] {
  const known = made.get(own)?.get(suffix);
  if (known) return known;
  let changed = false;
  const assets = own.map((a) => {
    const svg = drawingOf(a),
      mine = redraw(svg);
    changed ||= mine !== svg;
    const key = a.key + suffix;
    artWidths.set(key, a.width);
    artOrigins.set(key, [a.originX, a.originY]);
    return { ...a, key, url: SVG + btoa(mine) };
  });
  if (!changed) throw new Error(unchanged);
  made.set(own, (made.get(own) ?? new Map()).set(suffix, assets));
  return assets;
}
