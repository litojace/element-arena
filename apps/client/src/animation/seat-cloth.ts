/**
 * The rig parts of a champion who sits (champion-sits.ts) in a costume with
 * long cloth, or something hung low (skins/drape.ts): copies with the cloth
 * tucked away and the other lifted clear of the ground, which the
 * rig draws once it is down. Only a scene whose fighters sit makes them
 * (story/comic/cast/champion.ts); without them a rig keeps its cloth.
 */
import { seatedArt, seatsApart } from "../skins/drape";
import { artOrigins, artWidths, lumeLayers, type RigAsset } from "./assets";

const SVG = "data:image/svg+xml;base64,";

/** The key of a part's copy, or of one of its light layers' copies. */
export const seatedKey = (key: string) => `${key}~seated`;

/** The copies `assets` needs: none for most looks. */
export function seatedAssets(assets: readonly RigAsset[]): RigAsset[] {
  return assets.flatMap((a) => {
    const svg = atob(a.url.slice(SVG.length));
    if (!seatsApart(svg)) return [];
    const key = seatedKey(a.key);
    artWidths.set(key, a.width);
    artOrigins.set(key, [a.originX, a.originY]);
    const lights = lumeLayers.get(a.key);
    if (lights)
      lumeLayers.set(
        key,
        lights.map((l) => ({ ...l, key: seatedKey(l.key) })),
      );
    return [{ ...a, key, url: SVG + btoa(seatedArt(svg)) }];
  });
}
