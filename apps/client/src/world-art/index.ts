/**
 * The raid worlds, painted in code (no picture files): each illustrated raid
 * floor's court and everything round it, out to WORLD's edges. The Spire's
 * boss floors paint the same courts, under their summit grade.
 */
import { paintEveryStage, stagesOf } from "../courts/kit";
import type { Ctx, Part, WorldPainter } from "./kit";
import { coliseum } from "./coliseum";
import { lagoon } from "./lagoon";
import { lanternYard } from "./lantern-yard";
import { cloudDeck } from "./cloud-deck";
import { sunAtrium } from "./sun-atrium";
import { skyTerrace } from "./sky-terrace";
import { conductorRing } from "./conductor-ring";

export { WORLD } from "./kit";
export type { WorldPainter } from "./kit";

export const RAID_WORLDS = {
  "raid-coliseum": coliseum,
  lagoon,
  "lantern-yard": lanternYard,
  "cloud-deck": cloudDeck,
  "sun-atrium": sunAtrium,
  "sky-terrace": skyTerrace,
  "conductor-ring": conductorRing,
} satisfies Record<string, WorldPainter>;
export type RaidWorldId = keyof typeof RAID_WORLDS;

/**
 * World px per texel for the painting round the court: it shows past the
 * walls only, where a little softness doesn't matter, and keeps the texture
 * near 8 MB (1620 × 1215).
 */
export const WORLD_DENSITY = 0.45;

export function paintRaidWorld(c: Ctx, id: RaidWorldId, part: Part) {
  paintEveryStage(raidWorldStages(c, id, part));
}
/** The same painting, one stage per step (StagedPaint, courts/types.ts). */
export function* raidWorldStages(c: Ctx, id: RaidWorldId, part: Part) {
  yield* stagesOf(RAID_WORLDS[id].paint(c, part));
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
