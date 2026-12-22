// Where the battle meets the redrawn attacks: called for each boss, every
// frame, inside boss-spell-art.ts's `space` (warnings: never shrunk on Low).
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import type { BossCast } from "../boss-performance";
import type { Fx } from "../fx-engine";
import { drawCragmuffSkills } from "./cragmuff";
import { followOf } from "./kit/follow";
import { Stage } from "./kit/stage";
import { bossSkillsOf } from "./switch";
import { drawTidelotlSkills, TIDELOTL_REDRAWN } from "./tidelotl";

/** A boss with only some of its attacks redrawn: today's draws the others. */
const SOME: Partial<Record<RaidBossId, readonly BossCast["kind"][]>> = {
  tidewyrm: TIDELOTL_REDRAWN,
};
const DRAWN = {
  grumblecrag: drawCragmuffSkills,
  tidewyrm: drawTidelotlSkills,
};

/** The most pictures one frame of a fight shows at once. */
const PICTURES = 64;
/** In a scene's create: what the redrawn attacks draw with, made ahead. */
export function prepareBossSkills(fx: Fx, id: RaidBossId) {
  if (bossSkillsOf(id)) fx.preparePictures(PICTURES);
}

/** The hits today's effects still draw: those with no new effect that is on. */
export const drawnAsToday = (id: RaidBossId, casts: BossCast[]) =>
  bossSkillsOf(id)
    ? casts.filter((c) => SOME[id] && !SOME[id].includes(c.kind))
    : casts;

export function drawBossSkills(
  g: Phaser.GameObjects.Graphics,
  fx: Fx,
  glow: Stage["glow"],
  state: Snapshot,
  boss: Fighter,
  casts: readonly BossCast[],
  clock: number,
  low: boolean,
) {
  const id = state.raid!.boss;
  if (!bossSkillsOf(id)) return;
  DRAWN[id](
    new Stage(fx, glow, state, boss, id, low, g.getWorldTransformMatrix()),
    followOf(fx, boss.id),
    casts,
    clock,
  );
}
