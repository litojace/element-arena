/**
 * The raid worlds still painted in code (no picture files): a raid floor's
 * court and everything round it, out to WORLD's edges. The Spire's boss floors
 * paint the same courts, under their summit grade. An arena modeled in Blender
 * has no painter here (courts/modeled-raid.ts): nothing may show its old look.
 */
import type { RaidFloorId } from "../raid-floors";
import type { Ctx, Part, WorldPainter } from "./kit";
import { lanternYard } from "./lantern-yard";
import { cloudDeck } from "./cloud-deck";
import { skyTerrace } from "./sky-terrace";
import { conductorRing } from "./conductor-ring";

export { WORLD } from "./kit";
export type { WorldPainter } from "./kit";

/** Every raid arena, whether modeled or painted here. */
export type RaidWorldId = RaidFloorId | "raid-coliseum";

export const RAID_WORLDS: Partial<Record<RaidWorldId, WorldPainter>> = {
  "lantern-yard": lanternYard,
  "cloud-deck": cloudDeck,
  "sky-terrace": skyTerrace,
  "conductor-ring": conductorRing,
};

/** An arena's painter; an arena that has pictures has none. */
export function raidWorldPainter(id: RaidWorldId): WorldPainter {
  const painter = RAID_WORLDS[id];
  if (!painter)
    throw new Error(`world-art: raid arena "${id}" has no painter in code`);
  return painter;
}

/**
 * World px per texel for the painting round the court: it shows past the
 * walls only, where a little softness doesn't matter, and keeps the texture
 * near 8 MB (1620 × 1215).
 */
export const WORLD_DENSITY = 0.45;

export function paintRaidWorld(c: Ctx, id: RaidWorldId, part: Part) {
  raidWorldPainter(id).paint(c, part);
  if (part === "all") finishPainting(c);
}

/**
 * Wait here for a painting's canvas work to be done. A canvas on the GPU
 * queues its drawing and returns at once; the GPU then works through tens of
 * thousands of calls while the fight's first frames wait behind them (on CI's
 * software renderer, seconds with no new frame: #947's courts). Reading one
 * pixel back makes the bake finish while the arena is loading instead.
 */
export function finishPainting(c: Ctx) {
  if (typeof c.getImageData === "function") c.getImageData(0, 0, 1, 1);
}
