// Inkpurr's redrawn attacks: which effect each warning, each hit and each of
// its bodies has.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import { play, playMoment } from "../kit/calm";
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
      lunge: {
        life: LUNGE_LIFE,
        still: { warning: 0.9 },
        warning: lungeWarning,
        hit: drawLunge,
      },
      hands: {
        life: HANDS_LIFE,
        still: { warning: 0.9, hit: 0.15 },
        warning: handsWarning,
        hit: drawHands,
      },
      snuff: {
        life: SNUFF_LIFE,
        // `over`, here and below: the line at its edge has gone.
        still: { warning: 0.95, hit: 0.2, over: 0.34 },
        warning: snuffWarning,
        hit: drawSnuff,
      },
      curse: {
        life: CURSE_LIFE,
        still: { warning: 0.8, over: 0.8 },
        warning: (s, w) => curseWarning(s, w, bodies.now),
        hit: drawCurse,
      },
      // It is drawn from where the bodies went, not from its cast.
      split: {
        life: 0,
        still: { warning: 0.95 },
        warning: splitWarning,
        hit: () => {},
      },
      pulse: {
        life: PULSE_LIFE,
        // Out at its edge.
        still: { hit: 0.42, over: 0.62 },
        warning: (s, w) => pulseWarning(s, w, bodies.now),
        hit: (s, hit) => drawPulse(s, hit, bodies.now),
      },
      // The Ascendant's.
      nightfall: {
        life: NIGHT_LIFE,
        still: { warning: 0.95, hit: 0.25 },
        warning: nightWarning,
        hit: drawNight,
      },
      pounce: {
        life: POUNCE_LIFE,
        still: { warning: 0.9, hit: 0.2, over: 0.6 },
        warning: pounceWarning,
        hit: drawPounce,
      },
    };
  // What lies on the floor first, then what stands on it.
  drawSplit(stage, bodies);
  drawBodies(stage, bodies);
  drawAttacks(stage, attacks, landings, casts, clock);
  for (const g of vanished.follow(stage.state, snuffsNow(stage), clock, 0.5))
    play(stage, g, 0.4, 0.1, drawLetGo);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    playMoment(stage, m, MOMENT_LIFE, (s, it) => drawMoment(s, it, bodies), {
      // Still, the puddle has its moon whole again.
      beaten: 1.6,
    });
}
