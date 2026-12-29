/**
 * Cindrake's bracers from behind: the game draws them from the front and the
 * side only, and they would come off whenever it turns its back. Each arm at
 * rest is the same one seen from the other side, so it wears the front's.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { drawingOf, drawnOn } from "./drawn-on";

const BEHIND = /^rig-cindrake-up-(arm[LR])$/;
const WORN =
  /<g transform="[^"]*"><path d="[^"]*" fill="url\(#([^)]*-bracer)\)".*?<\/g>/;

function bracerOf(front: RigAsset) {
  const drawing = drawingOf(front),
    worn = WORN.exec(drawing);
  if (!worn)
    throw new Error(`${front.key}: its bracer is drawn another way now`);
  const [art, metal] = worn,
    end = "</linearGradient>",
    from = drawing.indexOf(`<linearGradient id="${metal}"`),
    to = drawing.indexOf(end, from) + end.length;
  return `<defs>${drawing.slice(from, to)}</defs>${art}`;
}
export const withBracersBehind = (assets: readonly RigAsset[]): RigAsset[] =>
  assets.map((asset) => {
    const arm = BEHIND.exec(asset.key)?.[1];
    if (!arm) return asset;
    const front = assets.find(({ key }) => key === `rig-cindrake-down-${arm}`);
    if (!front) throw new Error(`${asset.key}: no ${arm} from the front`);
    return drawnOn(asset, bracerOf(front));
  });
