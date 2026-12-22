// Cragmuff's redrawn attacks: which effect each kind of hit has.
import type { BossCast } from "../../boss-performance";
import { Landings, type Landing } from "../kit/landings";
import type { Stage } from "../kit/stage";
import type { BossSkillDesigns } from "../switch";
import { CHARGE_LIFE, drawCharge } from "./charge";
import {
  BROKEN_COURT,
  drawSlam,
  SLAM_LIFE,
  slamWarning,
  STONE_CROWN,
} from "./slam";

const LIFE: Partial<Record<BossCast["kind"], number>> = {
  slam: SLAM_LIFE,
  charge: CHARGE_LIFE,
};
export const CRAGMUFF_REDRAWN = Object.keys(LIFE) as BossCast["kind"][];

export function drawCragmuffSkills(
  stage: Stage,
  landings: Landings,
  casts: readonly BossCast[],
  clock: number,
  design: BossSkillDesigns["grumblecrag"],
) {
  const slam = design === "stone-crown" ? STONE_CROWN : BROKEN_COURT;
  for (const w of stage.state.raid!.warnings)
    if (w.kind === "slam") slamWarning(stage, w);
  for (const hit of landings.follow(stage.state, casts, clock, (k) => LIFE[k]))
    if (hit.cast.kind === "slam") drawSlam(stage, hit as Landing, slam);
    else drawCharge(stage, hit as Landing);
}
