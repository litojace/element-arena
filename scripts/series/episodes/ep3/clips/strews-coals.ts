/** Shot 30: Pyranda runs in, strews its hot coals out of the run, stands there
 *  and is sorry, and runs on to the stairs. */
import { alive, blinks } from "../../../engine/acting";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { clamp, mix } from "../../../engine/time";
import { bows, earsBack, leansBack } from "../../ep2/cast/leaning";
import { facingRight } from "../../ep2/cast/strides";
import type { Actor } from "../cast/roof-actors";
import { RUNS, strideAt } from "../plan/gallop-lands";
import { RUNS_OFF } from "../plan/moments";
import type { Coal } from "../props/hot-coals";
import { COALS } from "../props/left-by-the-door";
import { PYRANDA_STOPS } from "../shots/short-circuit";
import { gallop } from "./gallop";

/** Pyranda comes running from the front left, past the two, and strews its
 *  coals out of the run. */
const RUNS_IN = { until: 0.28, from: { x: 4.9, y: 0.5 } } as const,
  FALLS_FOR = 0.14;
function comesRunning({ at }: Actor, t: number): Partial<Actor> {
  if (t >= RUNS_IN.until) return {};
  const k = t / RUNS_IN.until,
    { legs, up } = gallop(2.8 * t);
  return {
    ...{ facing: "right", legs: facingRight(legs), tail: TAILS.streams },
    at: {
      x: mix(RUNS_IN.from.x, at.x, k),
      y: mix(RUNS_IN.from.y, at.y, k),
      up,
    },
  };
}
/** Where it is then: past the picture's right edge, on its way to the stairs. */
const RUNS_OFF_TO = { x: 10.4, y: 0.1 } as const;
function runsOff({ at }: Actor, t: number): Partial<Actor> {
  if (t < RUNS_OFF.from) return {};
  const k = (t - RUNS_OFF.from) / (RUNS_OFF.until - RUNS_OFF.from),
    { legs, up } = gallop(strideAt(RUNS.offTheCoals, t - RUNS_OFF.from));
  return {
    ...{ facing: "right", legs: facingRight(legs), tail: TAILS.streams },
    at: {
      x: mix(at.x, RUNS_OFF_TO.x, k ** 1.3),
      y: mix(at.y, RUNS_OFF_TO.y, k),
      up,
    },
  };
}
/** Each one falls as Pyranda goes by over it. */
export const strewn = (t: number): Coal[] =>
  COALS.flatMap((it) => {
    const { from, until } = RUNS_IN,
      passed = (until * (it.x - from.x)) / (PYRANDA_STOPS - from.x),
      left = 1 - clamp((t - passed) / FALLS_FOR);
    return left === 1 ? [] : [{ ...it, up: 0.3 * left }];
  });
/** `ow`: 0 to 1, as often as Coilemur lands on them. */
export const sorry = (pyranda: Actor, t: number, ow: number): Actor => ({
  ...pyranda,
  // (Its tail sweeps the floor with every "Ow".)
  tail: { ...swaying(TAILS.stiff, t * 1.6, 7 + 9 * ow), fire: 1.3 },
  ...comesRunning(pyranda, t),
  ...runsOff(pyranda, t),
  act(s) {
    const stands = t >= RUNS_IN.until && t < RUNS_OFF.from;
    alive(s, t, 5, 0.9);
    if (stands) {
      leansBack(s, -4 * ow);
      bows(s, 4 * ow);
      earsBack(s, 0.25 + 0.2 * ow);
    }
    s.shut(Math.max(stands ? 0.55 * ow : 0, blinks(t, [1.6, 4.4])));
  },
});
