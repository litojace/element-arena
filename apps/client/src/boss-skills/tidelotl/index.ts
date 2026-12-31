// Tidelotl's redrawn attacks: which effect each warning, each hit and each
// thing still in the water has.
import type { BossCast } from "../../boss-performance";
import { type Attack, type Attacks, drawAttacks } from "../kit/attacks";
import { play, playMoment, type Still } from "../kit/calm";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import { drawBreaker } from "./breaker";
import {
  BLOW_LIFE,
  bubblesNow,
  drawBlow,
  drawBubbles,
  drawPop,
  gatherWarning,
  POP_LIFE,
  prisonWarning,
} from "./bubbles";
import { drawGeyser, GEYSER_LIFE, geyserWarning } from "./geyser";
import { drawIsleGone, islesNow } from "./isle";
import { drawMoment, MOMENT_LIFE } from "./moments";
import { drawRise, roseInColumn, underNow } from "./rise";
import { drawSurfacing, SURFACE_LIFE, surfaceWarning } from "./surface";
import { drawSweep, SWEEP_LIFE, sweepWarning } from "./sweep";
import { drawFlood, drawTide, FLOOD_LIFE, tideWarning } from "./tide";
import {
  drawStill,
  drawUndertow,
  undertowNow,
  undertowWarning,
} from "./undertow";
import { drawWave } from "./wave";

/** It is drawn as it runs, not when it is cast: its cast shows nothing. */
const RUNS: Attack["hit"] = () => {};
/** The bubble at each muzzle; its spray is all motion. */
const BLOWN: Still = { warning: 0.9, hit: false };
const ATTACKS: Attacks = {
  dive: {
    life: SURFACE_LIFE,
    still: { warning: 0.92, hit: 0.26 },
    warning: surfaceWarning,
    hit: drawSurfacing,
  },
  bubbles: {
    life: BLOW_LIFE,
    still: BLOWN,
    warning: gatherWarning,
    hit: drawBlow,
  },
  prison: {
    life: BLOW_LIFE,
    still: BLOWN,
    warning: prisonWarning,
    hit: drawBlow,
  },
  hightide: {
    life: FLOOD_LIFE,
    still: { hit: false },
    warning: tideWarning,
    hit: drawFlood,
  },
  undertow: {
    life: 0,
    still: { warning: 0.95 },
    warning: undertowWarning,
    hit: RUNS,
  },
  // Its claw's sweep comes as a slam.
  slam: { life: SWEEP_LIFE, warning: sweepWarning, hit: drawSweep },
  // The Ascendant's.
  geyser: { life: GEYSER_LIFE, warning: geyserWarning, hit: drawGeyser },
};

const WENT: Record<string, typeof drawPop | undefined> = {
  whirl: drawStill,
  isle: drawIsleGone,
  under: drawRise,
};

export function drawTidelotlSkills(
  stage: Stage,
  { landings, moments, vanished }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  const now = [...undertowNow(stage), ...bubblesNow(stage)];
  drawTide(stage);
  drawUndertow(stage, now);
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  for (const wave of stage.state.raid!.waves ?? [])
    if (wave.gaps) drawBreaker(stage, wave);
    else drawWave(stage, wave);
  drawBubbles(stage, now);
  for (const g of vanished.follow(
    stage.state,
    [...now, ...islesNow(stage), ...underNow(stage)],
    clock,
    POP_LIFE,
  ))
    if (g.kind !== "under" || !roseInColumn(landings, g))
      play(stage, g, POP_LIFE, 0.2, WENT[g.kind] ?? drawPop);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    // Still, its ring of water is at its height.
    playMoment(stage, m, MOMENT_LIFE, drawMoment, { beaten: 0.4 });
}
