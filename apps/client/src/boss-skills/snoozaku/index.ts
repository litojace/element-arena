// Snoozaku's redrawn attacks: which effect each warning, each hit and each
// thing out of its dreams has.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import { play, playMoment } from "../kit/calm";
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
  drawRingGone,
  drawRings,
  LULLABY_LIFE,
  lullabyWarning,
  RING_GONE,
  ringsNow,
} from "./lullaby";
import { drawMoment, MOMENT_LIFE } from "./moments";
import { drawSlam, SLAM_LIFE, slamWarning } from "./slam";
import { CLEARS_LIFE, drawClears, snoreWarning } from "./snore";
import { drawStar, STARS_LIFE, starWarning } from "./stars";
import { drawTide, drawTideSpent, TIDE_LIFE, tideWarning } from "./tide";

/** Its attacks go by the names of the boss it was before (raid-roster.ts). */
const ATTACKS: Attacks = {
  lullaby: {
    life: LULLABY_LIFE,
    still: { hit: false },
    warning: lullabyWarning,
    hit: drawLullaby,
  },
  "tail-splash": {
    life: SLAM_LIFE,
    // Over, the trunk is back in its face: the body turns from the lane.
    still: { hit: 0.1, over: 0.62, joins: true },
    warning: slamWarning,
    hit: drawSlam,
  },
  "dream-bubbles": {
    life: BLOW_LIFE,
    still: { warning: 0.9, hit: false },
    warning: blowWarning,
    hit: drawBlow,
  },
  "falling-stars": {
    life: STARS_LIFE,
    still: { warning: false, hit: 0.12, over: 0.62 },
    warning: starWarning,
    hit: drawStar,
  },
  "whale-song": {
    life: CLEARS_LIFE,
    still: { warning: 0.35 },
    warning: snoreWarning,
    hit: drawClears,
  },
  // The Ascendant's.
  "dream-tide": {
    life: TIDE_LIFE,
    // It comes in as today's band does, its billows still: how far it has come
    // says how long is left.
    still: { warning: true },
    warning: tideWarning,
    hit: drawTide,
  },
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
  for (const hit of landings.left("dream-tide")) drawTideSpent(stage, hit);
  drawDreams(stage, now);
  const things = [...now, ...ringsNow(stage)];
  for (const g of vanished.follow(stage.state, things, clock, POP_LIFE))
    if (g.kind !== "ring") play(stage, g, POP_LIFE, 0.15, drawPop);
    else if (g.age < RING_GONE) drawRingGone(stage, g);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    playMoment(stage, m, MOMENT_LIFE, drawMoment);
}
