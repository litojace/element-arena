// Snoozaku's redrawn attacks: which effect each warning, each hit and each
// thing out of its dreams has.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import {
  BLOW_LIFE,
  blowWarning,
  drawBlow,
  drawDreams,
  drawPop,
  dreamsNow,
  POP_LIFE,
} from "./bubbles";
import { drawDream, dreamsOf } from "./dreams";
import {
  drawLullaby,
  drawRings,
  LULLABY_LIFE,
  lullabyWarning,
} from "./lullaby";
import { drawMoment, MOMENT_LIFE } from "./moments";
import { drawSlam, SLAM_LIFE, slamWarning } from "./slam";
import { CLEARS_LIFE, drawClears, snoreWarning } from "./snore";
import { drawStar, STARS_LIFE, starWarning } from "./stars";
import { drawTide, TIDE_LIFE, tideWarning } from "./tide";

/** Its attacks go by the names of the boss it was before (raid-roster.ts). */
const ATTACKS: Attacks = {
  lullaby: { life: LULLABY_LIFE, warning: lullabyWarning, hit: drawLullaby },
  "tail-splash": { life: SLAM_LIFE, warning: slamWarning, hit: drawSlam },
  "dream-bubbles": { life: BLOW_LIFE, warning: blowWarning, hit: drawBlow },
  "falling-stars": { life: STARS_LIFE, warning: starWarning, hit: drawStar },
  "whale-song": { life: CLEARS_LIFE, warning: snoreWarning, hit: drawClears },
  // The Ascendant's.
  "dream-tide": { life: TIDE_LIFE, warning: tideWarning, hit: drawTide },
};

export function drawSnoozakuSkills(
  stage: Stage,
  { landings, moments, vanished }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  const now = dreamsNow(stage);
  drawRings(stage);
  drawDream(stage, dreamsOf(stage.fx).follow(stage, clock));
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  drawDreams(stage, now);
  for (const g of vanished.follow(stage.state, now, clock, POP_LIFE))
    drawPop(stage, g);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    drawMoment(stage, m);
}
