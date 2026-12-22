// Where the battle meets the redrawn attacks: called for each boss, every
// frame, inside boss-spell-art.ts's `space` (warnings: never shrunk on Low).
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import type { BossCast } from "../boss-performance";
import type { Fx } from "../fx-engine";
import { CRAGMUFF_REDRAWN, drawCragmuffSkills } from "./cragmuff";
import { Landings } from "./kit/landings";
import { Stage } from "./kit/stage";
import { bossSkillsOf } from "./switch";
import { drawTidelotlSkills, TIDELOTL_REDRAWN } from "./tidelotl";

const landings = new WeakMap<Fx, Map<string, Landings>>();
const landingsOf = (fx: Fx, boss: string) => {
  let all = landings.get(fx);
  if (!all) landings.set(fx, (all = new Map()));
  let mine = all.get(boss);
  if (!mine) all.set(boss, (mine = new Landings()));
  return mine;
};
const REDRAWN: Partial<Record<RaidBossId, readonly BossCast["kind"][]>> = {
  grumblecrag: CRAGMUFF_REDRAWN,
  tidewyrm: TIDELOTL_REDRAWN,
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
    ? casts.filter((c) => !REDRAWN[id]?.includes(c.kind))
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
  const id = state.raid!.boss,
    crag = bossSkillsOf("grumblecrag"),
    tide = bossSkillsOf("tidewyrm");
  if (id === "grumblecrag" && crag)
    drawCragmuffSkills(
      new Stage(fx, glow, state, boss, id, low, g.getWorldTransformMatrix()),
      landingsOf(fx, boss.id),
      casts,
      clock,
      crag,
    );
  else if (id === "tidewyrm" && tide)
    drawTidelotlSkills(
      new Stage(fx, glow, state, boss, id, low, g.getWorldTransformMatrix()),
      landingsOf(fx, boss.id),
      casts,
      clock,
      tide,
    );
}
