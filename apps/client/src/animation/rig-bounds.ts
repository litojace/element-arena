import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import { RIG_BOUNDS as CLASSIC_BOUNDS } from "./rig-bounds.classic.data";
import { RIG_BOUNDS } from "./rig-bounds.data";
import type { Facing } from "./controller";
import type { Part } from "./assets";

/**
 * Each rig part's crop box, measured from what it really draws (owner,
 * 15 Dec: "tại sao lại có những cái limit khung hình như vày vậy. bỏ đi").
 * scripts/rig-bounds draws every part of every champion, look, view and
 * expression, light layers included, and saves where its pixels reach, with
 * a margin (rig-bounds.data.ts; docs/rig-bounds.md). No box is set by hand:
 * a new or changed drawing is measured again, and
 * tests/unit/rig-bounds-fresh.test.ts fails until it is. The classic drawings
 * keep a file of their own, so a champion brought back
 * (champion-redesign/in-use.ts) is cropped as it was.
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
/** The champion's own look a skin's look key belongs to. */
const ownLook = (key: string) => key.split("~")[0];
/** The measured looks of the drawing a champion is shown in. */
const looksOf = (id: string): Looks =>
  (redesignOf(id as CharacterId) ? RIG_BOUNDS : CLASSIC_BOUNDS).looks;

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
  const own = ownLook(lookKey),
    looks = looksOf(own),
    views = looks[lookKey];
  if (!views) return undefined;
  const mine = views[dir];
  if (mine && part in mine) return mine[part];
  return looks[own]?.[dir]?.[part] ?? null;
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
  const looks = looksOf(id),
    cast = looks === RIG_BOUNDS.looks ? "" : "classic/",
    name = `${cast}${id}/${dir}/${part}`;
  if (widest.has(name)) return widest.get(name)!;
  let out: Box | null = null;
  for (const [key, views] of Object.entries(looks)) {
    if (ownLook(key) !== id) continue;
    const b = views[dir]?.[part];
    if (!b) continue;
    out = out ? boxUnion(out, b) : b;
  }
  widest.set(name, out);
  return out;
}

/** Art units: what is worn at the neck starts above this, a belt below. */
const CHEST = 138;
/**
 * Whether a look's scarf part is round its neck (a scarf, a ruff, a collar),
 * from the front: Tidefin's and Wombolder's own is a belt.
 */
export function scarfAtNeck(lookKey: string): boolean {
  const worn =
    measuredBox(lookKey, "down", "scarf") ??
    widestBox(ownLook(lookKey), "down", "scarf");
  return !!worn && worn[1] < CHEST;
}

/**
 * Where any look's parts reach in the given views (art units): every
 * measured box of every look, joined. A frame that shows whole fighters
 * (fighter-frame.ts) is built from it.
 */
export function inkExtent(dirs: readonly Facing[]): Box {
  let out: Box | null = null;
  for (const bounds of [RIG_BOUNDS, CLASSIC_BOUNDS])
    for (const [key, views] of Object.entries(bounds.looks)) {
      if (looksOf(ownLook(key)) !== bounds.looks) continue;
      for (const dir of dirs)
        for (const b of Object.values(views[dir] ?? {}))
          if (b) out = out ? boxUnion(out, b) : b;
    }
  if (!out) throw new Error("rig-bounds.json holds no measured boxes");
  return out;
}
