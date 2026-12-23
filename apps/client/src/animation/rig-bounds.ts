import { RIG_BOUNDS } from "./rig-bounds.polished.data";
import type { Facing } from "./controller";
import type { Part } from "./assets";

/**
 * Each rig part's crop box, measured from what it really draws (owner,
 * 15 Dec: "tại sao lại có những cái limit khung hình như vày vậy. bỏ đi").
 * scripts/rig-bounds draws every part of every champion, look, view and
 * expression, light layers included, and saves where its pixels reach, with
 * a margin (rig-bounds.data.ts; docs/rig-bounds.md). No box is set by hand:
 * a new or changed drawing is measured again, and
 * tests/unit/rig-bounds-fresh.test.ts fails until it is.
 */
export type Box = readonly [x: number, y: number, w: number, h: number];
type Looks = Record<string, Record<string, Record<string, Box | null>>>;
/** The measured boxes' file (rig-bounds.data.ts, written by the script). */
export interface RigBoundsData {
  margin: number;
  alpha: number;
  /** Look key → view → part → [x, y, w, h], or null for nothing drawn. */
  looks: Looks;
}
const looks = RIG_BOUNDS.looks;

/**
 * The measured box of a look's part in a view (art units), null when the
 * part draws nothing there, undefined when the look wasn't measured.
 * `lookKey` is the champion's id and its textures' skin suffix. The file
 * keeps a skin's box only where it differs from the champion's own look
 * (most skins recolour and keep the outline).
 */
export function measuredBox(
  lookKey: string,
  dir: Facing,
  part: Part,
): Box | null | undefined {
  const views = looks[lookKey];
  if (!views) return undefined;
  const mine = views[dir];
  if (mine && part in mine) return mine[part];
  return looks[lookKey.split("~")[0]]?.[dir]?.[part] ?? null;
}

/** The smallest box holding both. */
function boxUnion(a: Box, b: Box): Box {
  const x = Math.min(a[0], b[0]),
    y = Math.min(a[1], b[1]);
  return [
    x,
    y,
    Math.max(a[0] + a[2], b[0] + b[2]) - x,
    Math.max(a[1] + a[3], b[1] + b[3]) - y,
  ];
}
const widest = new Map<string, Box | null>();
/**
 * The box holding a part in a view in every look of the champion: what a
 * look that wasn't measured crops, so it is never cut (the freshness test
 * keeps every look the game has measured; this is the safety net).
 */
export function widestBox(id: string, dir: Facing, part: Part): Box | null {
  const name = `${id}/${dir}/${part}`;
  if (widest.has(name)) return widest.get(name)!;
  let out: Box | null = null;
  for (const [key, views] of Object.entries(looks)) {
    if (key !== id && !key.startsWith(`${id}~`)) continue;
    const b = views[dir]?.[part];
    if (!b) continue;
    out = out ? boxUnion(out, b) : b;
  }
  widest.set(name, out);
  return out;
}

/**
 * Where any look's parts reach in the given views (art units): every
 * measured box of every look, joined. A frame that shows whole fighters
 * (fighter-frame.ts) is built from it.
 */
export function inkExtent(dirs: readonly Facing[]): Box {
  let out: Box | null = null;
  for (const views of Object.values(looks))
    for (const dir of dirs)
      for (const b of Object.values(views[dir] ?? {}))
        if (b) out = out ? boxUnion(out, b) : b;
  if (!out) throw new Error("rig-bounds.json holds no measured boxes");
  return out;
}
