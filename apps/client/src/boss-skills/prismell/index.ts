// Prismell's redrawn attacks: which effect each warning, each hit and each
// step of the light has.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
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
import {
  cagesOf,
  CLEARED_LIFE,
  drawBurst,
  drawCleared,
  UMBRAL_LIFE,
  umbralWarning,
} from "./umbral";

const LANCE = { life: LANCE_LIFE, warning: lanceWarning, hit: drawLance };
const ATTACKS: Attacks = {
  "prism-lance": LANCE,
  refraction: LANCE,
  "fan-display": { life: FAN_LIFE, warning: fanWarning, hit: drawFan },
  glare: { life: GLARE_LIFE, warning: glareWarning, hit: drawGlare },
  "halo-crush": { life: HALO_LIFE, warning: haloWarning, hit: drawHalo },
  // The Ascendant's.
  eclipse: { life: ECLIPSE_LIFE, warning: eclipseWarning, hit: drawEclipse },
  "umbral-prism": {
    life: UMBRAL_LIFE,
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
  drawScramble(stage);
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  for (const g of vanished.follow(
    stage.state,
    cagesOf(stage),
    clock,
    CLEARED_LIFE,
  ))
    drawCleared(stage, g, casts);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    drawMoment(stage, m);
}
