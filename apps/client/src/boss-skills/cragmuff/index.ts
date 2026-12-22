// Cragmuff's redrawn attacks: which effect each warning and each hit has.
import type { BossCast } from "../../boss-performance";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp } from "../kit/motion";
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

interface Attack {
  life: number;
  warning?: (stage: Stage, w: RaidWarning) => void;
  hit: (stage: Stage, hit: Landing) => void;
}
const SLAM: Attack = { life: SLAM_LIFE, warning: slamWarning, hit: drawSlam };
const ATTACKS: Partial<Record<BossCast["kind"], Attack>> = {
  slam: SLAM,
  charge: { life: CHARGE_LIFE, hit: drawCharge },
  volley: { life: VOLLEY_LIFE, warning: volleyWarning, hit: drawVolley },
  debris: { life: DEBRIS_LIFE, warning: debrisWarning, hit: drawDebris },
  eruption: {
    life: ERUPTION_LIFE,
    warning: eruptionWarning,
    hit: drawEruption,
  },
  share: { life: METEOR_LIFE, warning: meteorWarning, hit: drawMeteor },
  // The Ascendant's.
  avalanche: {
    life: CHARGE_LIFE,
    warning: avalancheWarning,
    hit: drawCharge,
  },
  fissure: { life: FISSURE_LIFE, warning: fissureWarning, hit: drawFissure },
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
  for (const w of raid.warnings) ATTACKS[w.kind]?.warning?.(stage, w);
  if (raid.closingRadius) drawRing(stage, raid.closingRadius);
  for (const hit of landings.follow(
    stage.state,
    casts,
    clock,
    (kind) => ATTACKS[kind]?.life,
  ))
    ATTACKS[hit.cast.kind]!.hit(stage, hit);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    drawMoment(stage, m);
}
