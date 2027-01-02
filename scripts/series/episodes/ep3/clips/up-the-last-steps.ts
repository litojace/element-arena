/** Shot 3b: nobody comes. Voltkit looks at the black doorway, blinks, leans in;
 *  and only then something moves down there: a hat's beak and two ears, up a
 *  step and down a little, higher; one mitt on the sill, the other; the face
 *  comes into the lamp's light, hangs there, and heaves itself over the sill. */
import { alive, blinks } from "../../../engine/acting";
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { COMES_UP } from "../plan/moments";
import { behindSill, mittsOnSill, type MittAt } from "../props/behind-sill";
import { ON_THE_STEPS, UP_THE_LAST_STEPS } from "../shots/up-the-last-steps";
import type { Clip } from "./clip";

/** How much of it is still under the sill at each step's top, in heights. */
const HIDDEN = [1.25, 0.86, 0.7, 0.5, 0.33] as const,
  /** It sinks back so far after a step, and a step takes so long. */
  SINKS = 0.07,
  STEP = 0.34;
const { steps: STEPS, paws: PAWS, falls: FALLS, seconds: SECONDS } = COMES_UP;

/** One last heave, and it tips over the sill the way it lies in shot 4. */
const HEAVES = { hidden: 0.08, tips: 20 } as const;
const climbedTo = (t: number) =>
  STEPS.reduce<number>(
    (all, at, i) =>
      all +
      (HIDDEN[i + 1] - HIDDEN[i] - SINKS) * ease(t, at, at + STEP) +
      SINKS * ease(t, at + STEP, at + STEP + 0.3),
    HIDDEN[0],
  );
const hiddenAt = (t: number) =>
  mix(climbedTo(t), HEAVES.hidden, ease(t, FALLS, SECONDS - 0.06));
/** Each mitt comes up beside its head, and slaps down on the sill. */
function mitt(arm: "armL" | "armR", t: number, hidden: number): MittAt {
  const at = PAWS[arm === "armL" ? 0 : 1],
    up = ease(t, at - 0.2, at - 0.06),
    down = ease(t, at - 0.06, at);
  return {
    ...{ arm, x: arm === "armL" ? 0.28 : -0.28 },
    up: hidden + mix(-0.12, 0.23, up) - 0.13 * down,
  };
}
function climber(pyranda: Actor, t: number): Actor {
  const hidden = hiddenAt(t),
    falls = ease(t, FALLS, SECONDS),
    steps = STEPS.reduce((all, at) => all + bump(t, at, at + STEP), 0);
  return {
    ...pyranda,
    // (Its flame is down there behind it.)
    tail: { ...TAILS.low, fire: 0 },
    at: { ...ON_THE_STEPS, up: -hidden },
    mouth: t > STEPS[2] ? "agape" : "small",
    before: [
      mittsOnSill([mitt("armL", t, hidden), mitt("armR", t, hidden)]),
      behindSill({
        hidden,
        dark: 0.86 * (1 - ease(t, STEPS[1], STEPS[3] + STEP)),
      }),
    ],
    act(s) {
      alive(s, t, 7, 1);
      // (From one foot to the other, and its head hangs more with each.)
      s.p.head.rotation += 0.06 * Math.sin(t * 5) * (1 - falls);
      tilts(s, HEAVES.tips * falls);
      s.squash(1 + 0.05 * steps, 1 - 0.06 * steps);
    },
  };
}
function waits(voltkit: Actor, t: number): Actor {
  const { leans, sees } = COMES_UP,
    saw = t >= sees,
    bends = ease(t, leans, leans + 0.4) * (1 - ease(t, sees, sees + 0.2)),
    backs = bump(t, sees, sees + 0.5);
  return {
    ...voltkit,
    mood: saw ? "happy" : "normal",
    mouth: saw ? "open" : "small",
    tail: swaying(TAILS.pleased, t, saw ? 8 : 3),
    arms: both(SIDE.farHangs, SIDE.hangs),
    act(s) {
      alive(s, t, 3.4, 0.8);
      bows(s, 9 * bends);
      leansBack(s, 5 * backs);
      s.shut(blinks(t, COMES_UP.blinks));
    },
  };
}
export const UP_THE_LAST_STEPS_CLIP: Clip = {
  shot: UP_THE_LAST_STEPS,
  seconds: SECONDS,
  faces: { voltkit: [{ from: COMES_UP.sees, mood: "happy" }] },
  moves: (t, { who: [pyranda, voltkit] }) => ({
    who: [...(t >= STEPS[0] ? [climber(pyranda, t)] : []), waits(voltkit, t)],
  }),
};
