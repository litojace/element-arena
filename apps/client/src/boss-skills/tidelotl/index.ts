// Tidelotl's redrawn attacks: which effect each warning, each hit and each
// thing still in the water has.
import type { BossCast } from "../../boss-performance";
import { type Attack, type Attacks, drawAttacks } from "../kit/attacks";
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
const ATTACKS: Attacks = {
  dive: { life: SURFACE_LIFE, warning: surfaceWarning, hit: drawSurfacing },
  bubbles: { life: BLOW_LIFE, warning: gatherWarning, hit: drawBlow },
  prison: { life: BLOW_LIFE, warning: prisonWarning, hit: drawBlow },
  hightide: { life: FLOOD_LIFE, warning: tideWarning, hit: drawFlood },
  undertow: { life: 0, warning: undertowWarning, hit: RUNS },
  // Its tail sweep comes as a slam.
  slam: { life: SWEEP_LIFE, warning: sweepWarning, hit: drawSweep },
  // The Ascendant's.
  geyser: { life: GEYSER_LIFE, warning: geyserWarning, hit: drawGeyser },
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
    [...now, ...islesNow(stage)],
    clock,
    POP_LIFE,
  ))
    if (g.kind === "whirl") drawStill(stage, g);
    else if (g.kind === "isle") drawIsleGone(stage, g);
    else drawPop(stage, g);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    drawMoment(stage, m);
}
