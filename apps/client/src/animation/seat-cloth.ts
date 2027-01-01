/**
 * The rig parts of a champion who sits (champion-sits.ts) in a costume with
 * long cloth, or something hung low (skins/drape.ts): copies with the cloth
 * tucked away and the other lifted clear of the ground, which the
 * rig draws once it is down. Only a scene whose fighters sit makes them
 * (story/comic/cast/champion.ts); without them a rig keeps its cloth.
 */
import { seatedArt, seatsApart } from "../skins/drape";
import type { Facing } from "./controller";
import { seatedLegArt, type Leg } from "./seated-leg-art";
import { curledTail } from "./seated-tail";
import {
  artOrigins,
  artWidths,
  lumeLayers,
  wornLayers,
  type RigAsset,
} from "./assets";

const SVG = "data:image/svg+xml;base64,";

/** The key of a part's copy, or of one of its light layers' copies. */
export const seatedKey = (key: string) => `${key}~seated`;

/** Of the champions whose legs aren't two stubs, none has legs to sit on. */
const OTHER_LEGS = "mystowl|halcyra|shadopus";
/** From the front and behind, Auralynx sits on its own, spread to both sides
 *  (owner, 31 Dec); from the side it sits like everybody. */
const HANG_SPREAD = "auralynx-(?:up|down)";
const LEG = new RegExp(
  `^rig-(?!${OTHER_LEGS}|${HANG_SPREAD})[a-z]+-(up|down|left|right)-(leg[LR])(~[a-z0-9-]+){0,2}$`,
);
/** What a costume has round the hips. */
const HIPS = /^rig-[a-z]+-left-body/;
/** A leg's drawing for one who sits, coming out from under a hem or out of
 *  the bare body; nothing for any other part. */
function seatedLeg(a: RigAsset, underHem: boolean): RigAsset | undefined {
  const [, dir, leg] = LEG.exec(a.key) ?? [];
  if (!leg) return undefined;
  const key = seatedKey(a.key),
    art = seatedLegArt(a, dir as Facing, leg as Leg, underHem);
  artWidths.set(key, art.width);
  artOrigins.set(key, [art.originX, art.originY]);
  return { ...a, ...art, key };
}

/** The copies `assets` needs: none for most looks. */
export function seatedAssets(assets: readonly RigAsset[]): RigAsset[] {
  const underHem = assets.some(
    ({ key }) => HIPS.test(key) && wornLayers.has(key),
  );
  return assets.flatMap((a) => {
    const leg = seatedLeg(a, underHem);
    if (leg) return [leg];
    const svg = atob(a.url.slice(SVG.length));
    const curled = curledTail(a, svg);
    if (!curled && !seatsApart(svg)) return [];
    const key = seatedKey(a.key),
      drawn = curled ?? { svg, width: a.width, originX: a.originX };
    artWidths.set(key, drawn.width);
    artOrigins.set(key, [drawn.originX, a.originY]);
    if (wornLayers.has(a.key)) wornLayers.add(key);
    const lights = lumeLayers.get(a.key);
    if (lights)
      lumeLayers.set(
        key,
        lights.map((l) => ({ ...l, key: seatedKey(l.key) })),
      );
    return [
      {
        ...a,
        key,
        width: drawn.width,
        originX: drawn.originX,
        url: SVG + btoa(seatedArt(drawn.svg)),
      },
    ];
  });
}
