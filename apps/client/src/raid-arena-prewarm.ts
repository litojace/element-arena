/**
 * Raid arenas whose pieces are images (raid-piece-stage.ts) draw their atlas
 * when the arena scene is created, like the boss's own (boss-vector-prewarm.ts),
 * not on the fight's first frame.
 */
import type Phaser from "phaser";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { yardAtlas } from "./raid-gloomshade-art";
import { prewarmLantern } from "./story/keepers/inkpurr-lantern-art";
import { prewarmRing } from "./raid-storm-twins-art";

export function prewarmRaidArena(
  scene: Phaser.Scene,
  raid: { boss: RaidBossId; trait?: string; story?: unknown; spire?: unknown },
) {
  if (raid.boss === "gloomshade") {
    yardAtlas(scene, raid);
    if (raid.story) prewarmLantern(scene);
  } else if (raid.boss === "storm-twins") prewarmRing(scene);
}
