// Prismell's redrawn attacks: which effect each warning, each hit and each
// step of the light has.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import { play, playMoment } from "../kit/calm";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import { drawEclipse, ECLIPSE_LIFE, eclipseWarning } from "./eclipse";
import { drawFan, FAN_LIFE, fanWarning } from "./fan";
import { drawGlare, GLARE_LIFE, glareWarning } from "./glare";
import { drawHalo, HALO_LIFE, haloWarning } from "./halo";
import { drawLance, LANCE_LIFE, lanceWarning } from "./lance";
import { drawMoment, MOMENT_LIFE } from "./moments";
import { drawRelay } from "./relay";
import { drawScramble } from "./scramble";
import { drawSinge } from "./singe";
import {
  cagesOf,
  CLEARED_LIFE,
  drawBurst,
  drawCleared,
  UMBRAL_LIFE,
  umbralWarning,
} from "./umbral";

const LANCE = {
  still: { warning: 0.9, hit: 0.1, over: 0.7 },
  life: LANCE_LIFE,
  warning: lanceWarning,
  hit: drawLance,
};
const ATTACKS: Attacks = {
  "prism-lance": LANCE,
  refraction: LANCE,
  "fan-display": {
    life: FAN_LIFE,
    still: { warning: 0.95, hit: 0.2, over: 0.7 },
    warning: fanWarning,
    hit: drawFan,
  },
  glare: {
    life: GLARE_LIFE,
    still: { warning: 0.95, hit: 0.12, over: 0.6 },
    warning: glareWarning,
    hit: drawGlare,
  },
  "halo-crush": {
    life: HALO_LIFE,
    still: { warning: 0.92, hit: 0.2, over: 0.65 },
    warning: haloWarning,
    hit: drawHalo,
  },
  // The Ascendant's.
  eclipse: {
    life: ECLIPSE_LIFE,
    still: { warning: 0.85, hit: 0.2, over: 0.9 },
    warning: eclipseWarning,
    hit: drawEclipse,
  },
  "umbral-prism": {
    life: UMBRAL_LIFE,
    still: { warning: 0.5, hit: 0.2, over: 0.6 },
    warning: umbralWarning,
    hit: drawBurst,
  },
};

export function drawPrismellSkills(
  stage: Stage,
  { landings, moments, vanished }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  drawRelay(stage, clock);
  drawSinge(stage, clock);
  drawScramble(stage);
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  for (const g of vanished.follow(
    stage.state,
    cagesOf(stage),
    clock,
    CLEARED_LIFE,
  ))
    play(stage, g, CLEARED_LIFE, 0.25, (s, it) => drawCleared(s, it, landings));
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    playMoment(stage, m, MOMENT_LIFE, drawMoment);
}
