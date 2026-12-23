// Cragmuff's redrawn attacks: which effect each warning and each hit has.
import type { BossCast } from "../../boss-performance";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { type Attack, type Attacks, drawAttacks } from "../kit/attacks";
import type { Landing } from "../kit/landings";
import { clamp } from "../kit/motion";
import { playMoment } from "../kit/calm";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import { CHARGE_LIFE, drawCharge } from "./charge";
import { DEBRIS_LIFE, debrisWarning, drawDebris } from "./debris";
import {
  drawEruption,
  drawRunning,
  ERUPTION_LIFE,
  eruptionWarning,
} from "./eruption";
import { drawFissure, FISSURE_LIFE, fissureWarning } from "./fissure";
import { drawMeteor, METEOR_LIFE, meteorWarning } from "./meteor";
import { drawMoment, MOMENT_LIFE } from "./moments";
import { drawRing } from "./ring";
import { drawSlam, SLAM_LIFE, slamWarning } from "./slam";
import { drawVolley, VOLLEY_LIFE, volleyWarning } from "./volley";

const SLAM: Attack = {
  life: SLAM_LIFE,
  still: { warning: 0.9, over: 0.6 },
  warning: slamWarning,
  hit: drawSlam,
};
const ATTACKS: Attacks = {
  slam: SLAM,
  // It follows the ram down its lane.
  charge: { life: CHARGE_LIFE, still: { hit: true }, hit: drawCharge },
  volley: {
    life: VOLLEY_LIFE,
    still: { warning: false, over: 0.8 },
    warning: volleyWarning,
    hit: drawVolley,
  },
  debris: {
    life: DEBRIS_LIFE,
    still: { warning: 0.6, over: 0.6 },
    warning: debrisWarning,
    hit: drawDebris,
  },
  eruption: {
    life: ERUPTION_LIFE,
    still: { warning: 0.95, over: 0.6 },
    warning: eruptionWarning,
    hit: drawEruption,
  },
  share: {
    life: METEOR_LIFE,
    still: { over: 0.8 },
    warning: meteorWarning,
    hit: drawMeteor,
  },
  // The Ascendant's.
  avalanche: {
    life: CHARGE_LIFE,
    still: { warning: 0.9, hit: true },
    warning: avalancheWarning,
    hit: drawCharge,
  },
  fissure: {
    life: FISSURE_LIFE,
    still: { warning: 0.9, over: 0.6 },
    warning: fissureWarning,
    hit: drawFissure,
  },
  "twin-slam": { ...SLAM, hit: twinSlam },
};

/** The lane it will run splits ahead of it: this charge leaves a fissure. */
function avalancheWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.6;
  if (stage.time < w.at)
    drawRunning(
      stage,
      { x: w.x, y: w.y + 20 },
      { x: w.tx, y: w.ty },
      0.85 * clamp((stage.time - start) / (w.at - start)),
      0.8,
      10,
      w.id,
    );
}
/** The first slam sends a crack to where the second will land. */
function twinSlam(stage: Stage, hit: Landing) {
  drawSlam(stage, hit);
  const next = stage.state.raid!.warnings.find(
    (w) => w.kind === "twin-slam" && w.id !== hit.cast.id && w.at > stage.time,
  );
  if (next)
    drawRunning(
      stage,
      hit.cast,
      next,
      hit.age / Math.max(0.1, next.at - hit.landed),
      1,
      15,
      next.id,
    );
}

export function drawCragmuffSkills(
  stage: Stage,
  { landings, moments }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  const raid = stage.state.raid!;
  if (raid.closingRadius) drawRing(stage, raid.closingRadius);
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    playMoment(stage, m, MOMENT_LIFE, drawMoment);
}
