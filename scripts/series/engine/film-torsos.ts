/**
 * The film's own torsos from the front, beside the game's: without the chestnut
 * Pyranda's has on it, for when its paws are elsewhere; and `open`, without the
 * line up its sides, for when the scene bends the arms that come out from under
 * it, and draws that line to fit them (engine/front-arms.ts).
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";
import { BELLY_LINE } from "../props/torso-edge";

const SVG = "data:image/svg+xml;base64,";
const FROM_US = /^rig-(voltkit|pyranda|mossloth|cindrake|coilemur)-down-body$/;
const HELD = /<g data-held="1">.*?<\/g>/s;
/** The outline alone, however the game leaves it: round the whole torso; or
 *  open at the shoulders, with its two ends thinned to nothing. Cindrake's goes
 *  on up its neck, and keeps that. */
const LINE =
  /<path d="M100 112[^"]*Z" fill="none"\/>|<path d="M127\.4 129[^"M]*(M[^"]*)?" fill="none"\/>(?:<path d="[^"]*" fill="#[0-9a-f]{6}" stroke="none"\/>){2}/;

export interface TorsoWays {
  /** Without the chestnut. */
  empty?: boolean;
  /** Without the line up its sides. */
  open?: boolean;
}
/** Those with a chestnut first: a torso that has none is the same without. */
const WAYS: readonly TorsoWays[] = [
  { open: true },
  { empty: true },
  { empty: true, open: true },
];
/** Its name among the pictures: the game's own, if there is no other. */
export function torsoKey(key: string, { empty, open }: TorsoWays) {
  if (!FROM_US.test(key)) return key;
  const bare = empty && key === "rig-pyranda-down-body";
  return `${key}${bare ? "-empty" : ""}${open ? "-open" : ""}`;
}
function changed(drawing: string, key: string, what: RegExp, into: string) {
  if (!what.test(drawing))
    throw new Error(`${key}: its torso is drawn another way now (${what})`);
  return drawing.replace(what, into);
}
/** All but the game's own, of one champion. */
export function filmTorsos(assets: readonly RigAsset[]): RigAsset[] {
  const asset = assets.find(({ key }) => FROM_US.test(key));
  if (!asset) return [];
  const { key } = asset,
    own = atob(asset.url.slice(SVG.length));
  const drawn = new Map<string, RigAsset>();
  for (const way of WAYS) {
    const name = torsoKey(key, way);
    // (Only Pyranda's has a chestnut to take off.)
    if (name === key || drawn.has(name)) continue;
    let drawing = own;
    if (way.empty) drawing = changed(drawing, key, HELD, "");
    if (way.open)
      drawing = changed(
        drawing,
        key,
        LINE,
        `<path d="${BELLY_LINE}$1" fill="none"/>`,
      );
    drawn.set(name, { ...asset, key: name, url: SVG + btoa(drawing) });
  }
  return [...drawn.values()];
}
