// Lumiwick's redrawn attacks: which effect each warning, each hit and each
// thing still burning has. Ember Rain and the braziers are the terrace's own
// (sky-terrace/, raid-emberwing-terrace-rig.ts).
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import { playMoment } from "../kit/calm";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import { BURN_LIFE, drawBurn } from "./burn";
import { DIVE_LIFE, diveLands, diveWarning, drawDive } from "./dive";
import { drawGale, GALE_LIFE, galeWarning } from "./gale";
import { drawGust, GUST_LIFE, gustWarning } from "./gust";
import { drawMoment, MOMENT_LIFE } from "./moments";
import {
  drawRing,
  drawRingGone,
  drawRingStart,
  RING_LIFE,
  ringsNow,
  ringWarning,
} from "./ring";
import { drawSealBreak, SEAL_LIFE, sealWarning } from "./seal";
import {
  drawBurning,
  drawPour,
  drawSet,
  POUR_LIFE,
  pourWarning,
  type Wax,
  waxNow,
} from "./wax";
import { drawSnap, SNAP_LIFE, wicksWarning } from "./wicks";

const ATTACKS: Attacks = {
  "dive-bomb": {
    life: DIVE_LIFE,
    // The dart at the head of its lane, then the crown it lands in.
    still: { warning: 1, hit: 0.75, from: diveLands },
    warning: diveWarning,
    hit: drawDive,
  },
  "wing-gust": {
    life: GUST_LIFE,
    still: { warning: 0.8, hit: 0.3, over: 0.5 },
    warning: gustWarning,
    hit: drawGust,
  },
  "flame-ring": {
    life: RING_LIFE,
    still: { warning: 0.95, hit: false },
    warning: ringWarning,
    hit: drawRingStart,
  },
  "scorched-earth": {
    life: POUR_LIFE,
    still: { warning: 0.5, hit: false },
    warning: pourWarning,
    hit: drawPour,
  },
  "heat-mark": {
    life: SEAL_LIFE,
    // Its candle tells the time: it burns down as ever.
    still: { warning: true, hit: 0.2, over: 0.8 },
    warning: sealWarning,
    hit: drawSealBreak,
  },
  // The Ascendant's.
  "snuff-gale": {
    life: GALE_LIFE,
    still: { warning: 0.7, hit: 0.25, over: 0.9 },
    warning: galeWarning,
    hit: drawGale,
  },
  "bound-wicks": {
    life: SNAP_LIFE,
    still: { warning: true, hit: 0.1, over: 0.5 },
    warning: wicksWarning,
    hit: drawSnap,
  },
};

export function drawLumiwickSkills(
  stage: Stage,
  { landings, moments, vanished }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  const wax = waxNow(stage),
    rings = stage.state.raid!.flameRings ?? [];
  drawBurning(stage, wax);
  for (const ring of rings) drawRing(stage, ring);
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  for (const g of vanished.follow(
    stage.state,
    [...wax, ...ringsNow(stage)],
    clock,
    BURN_LIFE,
  ))
    // Both only fade: the same under Reduce motion.
    if (g.kind === "ring") drawRingGone(stage, g);
    else {
      drawBurn(stage, g as typeof g & Wax);
      drawSet(stage, g as typeof g & Wax);
    }
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    // Still, its lanterns are up.
    playMoment(stage, m, MOMENT_LIFE, drawMoment, { beaten: 1.9 });
}
