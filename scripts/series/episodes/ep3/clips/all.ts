/** Every shot that moves, in the film's order. */
import { nameOfClip } from "../plan/cut";
import { actedAt, filmedAt } from "../plan/pace";
import type { Clip } from "./clip";
import { BY_THE_FLAME_CLIPS } from "./by-the-flame";
import { COME_CLOSER } from "./come-closer";
import { COLD_OPEN } from "./flies-backward";
import { STAYS_FOREVER } from "./forever";
import { THREE_CLINKS } from "./three-clinks";
import { DOWN_THE_STAIRS } from "./down-the-stairs";
import { KNEES_STILL_SHAKE } from "./knees-still-shake";
import { LAST_DOOR_CLIPS } from "./last-door";
import { UP_THE_STAIRS } from "./up-the-stairs";
import { WHY_NOBODY_STAYS } from "./why-nobody-stays";
import { RUNS_CLIPS } from "./runs";
import { BIRTHDAY } from "./birthday";
import { BACK_AGAIN_CLIP } from "./back-again";
import { OVER_TO_THE_DOOR_CLIP } from "./over-to-the-door";
import { UP_THE_LAST_STEPS_CLIP } from "./up-the-last-steps";
import { WINDS_IN_CLIP } from "./winds-in";
import { LIGHTS_OUT } from "./lights-out";
import { IT_SAID_HI } from "./it-said-hi";
import { LONG_BLINK_CLIPS } from "./long-blink";
import { GIVES_IT_BACK } from "./gives-it-back";
import { GOODBYE } from "./goodbye";
import { BADGE_CLINKS } from "./badge-clinks";
import { THE_FREEZE } from "./count-again";
import { INK_CREEPS } from "./ink-creeps";
import { A_VISITOR } from "./a-visitor";
import { KEYS_LIFT } from "./keys-lift";
import { HIDES_BEHIND_PIPE } from "./hides-behind-pipe";
import { BLINKS_ONCE } from "./nobody";
import { VISITORS_COME } from "./visitors-come";
import { PALM_UP } from "./palm-up";
import { FIRST_PULL_CLIP } from "./first-pull";
import { SAYS_RUN_CLIP } from "./says-run";
import { STUCK } from "./stuck";
import { WEARS_IRON } from "./wears-iron";

/** A clip on the film's clock (plan/pace.ts). */
function paced(clip: Clip): Clip {
  const name = nameOfClip(clip.shot.shot);
  return {
    ...clip,
    seconds: filmedAt(name, clip.seconds),
    moves: (t, ...more) => clip.moves(actedAt(name, t), ...more),
  };
}

export const CLIPS: readonly Clip[] = [
  COLD_OPEN,
  ...UP_THE_STAIRS,
  DOWN_THE_STAIRS,
  KNEES_STILL_SHAKE,
  ...LAST_DOOR_CLIPS,
  WHY_NOBODY_STAYS,
  BLINKS_ONCE,
  ...VISITORS_COME,
  THREE_CLINKS,
  COME_CLOSER,
  WEARS_IRON,
  FIRST_PULL_CLIP,
  ...STUCK,
  STAYS_FOREVER,
  SAYS_RUN_CLIP,
  ...RUNS_CLIPS,
  UP_THE_LAST_STEPS_CLIP,
  OVER_TO_THE_DOOR_CLIP,
  WINDS_IN_CLIP,
  BACK_AGAIN_CLIP,
  ...BIRTHDAY,
  ...LIGHTS_OUT,
  ...BY_THE_FLAME_CLIPS,
  ...IT_SAID_HI,
  ...LONG_BLINK_CLIPS,
  ...GIVES_IT_BACK,
  GOODBYE,
  BADGE_CLINKS,
  INK_CREEPS,
  PALM_UP,
  A_VISITOR,
  KEYS_LIFT,
  HIDES_BEHIND_PIPE,
  THE_FREEZE,
]
  .map(paced)
  .sort((a, b) => a.shot.shot - b.shot.shot);
