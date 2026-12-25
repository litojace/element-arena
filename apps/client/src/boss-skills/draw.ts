// Where the battle meets the redrawn attacks: called for each boss, every
// frame, inside boss-spell-art.ts's `space` (warnings: never shrunk on Low).
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import type { BossCast } from "../boss-performance";
import type { Fx } from "../fx-engine";
import { drawCragmuffSkills } from "./cragmuff";
import { followOf } from "./kit/follow";
import { drawInkpurrSkills } from "./inkpurr";
import { drawLumiwickSkills } from "./lumiwick";
import { Stage } from "./kit/stage";
import { drawPrismellSkills } from "./prismell";
import { drawSnoozakuSkills } from "./snoozaku";
import { drawStormTwinsSkills } from "./storm-twins";
import { bossSkillsOf } from "./switch";
import { drawTidelotlSkills } from "./tidelotl";

const DRAWN = {
  grumblecrag: drawCragmuffSkills,
  tidewyrm: drawTidelotlSkills,
  gloomshade: drawInkpurrSkills,
  somnara: drawSnoozakuSkills,
  prismatail: drawPrismellSkills,
  emberwing: drawLumiwickSkills,
  "storm-twins": drawStormTwinsSkills,
};

/** The most pictures one frame of a fight shows at once. */
const PICTURES = 96;
/** In a scene's create: what the redrawn attacks draw with, made ahead. */
export function prepareBossSkills(fx: Fx, id: RaidBossId) {
  if (bossSkillsOf(id)) fx.preparePictures(PICTURES);
}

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
