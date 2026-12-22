// Inkpurr's redrawn attacks: which effect each warning, each hit and each of
// its bodies has.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import { bodiesOf } from "./bodies";
import { CURSE_LIFE, curseWarning, drawCurse } from "./curse";
import { drawHands, HANDS_LIFE, handsWarning } from "./hands";
import { drawLunge, LUNGE_LIFE, lungeWarning } from "./lunge";
import { drawBodies, drawMoment, MOMENT_LIFE } from "./moments";
import { drawNight, NIGHT_LIFE, nightWarning } from "./night";
import { drawPounce, POUNCE_LIFE, pounceWarning } from "./pounce";
import { drawPulse, PULSE_LIFE, pulseWarning } from "./pulse";
import {
  drawLetGo,
  drawSnuff,
  SNUFF_LIFE,
  snuffsNow,
  snuffWarning,
} from "./snuff";
import { drawSplit, splitWarning } from "./split";

export function drawInkpurrSkills(
  stage: Stage,
  { landings, moments, vanished }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  const bodies = bodiesOf(stage.fx).follow(stage, clock),
    attacks: Attacks = {
      lunge: { life: LUNGE_LIFE, warning: lungeWarning, hit: drawLunge },
      hands: { life: HANDS_LIFE, warning: handsWarning, hit: drawHands },
      snuff: { life: SNUFF_LIFE, warning: snuffWarning, hit: drawSnuff },
      curse: {
        life: CURSE_LIFE,
        warning: (s, w) => curseWarning(s, w, bodies.now),
        hit: drawCurse,
      },
      // It is drawn from where the bodies went, not from its cast.
      split: { life: 0, warning: splitWarning, hit: () => {} },
      pulse: {
        life: PULSE_LIFE,
        warning: (s, w) => pulseWarning(s, w, bodies.now),
        hit: (s, hit) => drawPulse(s, hit, bodies.now),
      },
      // The Ascendant's.
      nightfall: { life: NIGHT_LIFE, warning: nightWarning, hit: drawNight },
      pounce: { life: POUNCE_LIFE, warning: pounceWarning, hit: drawPounce },
    };
  // What lies on the floor first, then what stands on it.
  drawSplit(stage, bodies);
  drawBodies(stage, bodies);
  drawAttacks(stage, attacks, landings, casts, clock);
  for (const g of vanished.follow(stage.state, snuffsNow(stage), clock, 0.5))
    drawLetGo(stage, g);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    drawMoment(stage, m, bodies);
}
