/**
 * The acts tails are tried in: who does what (bodies.ts), seen from where, and
 * how its owner WANTS to hold the tail meanwhile; what the tail then does is
 * the soft chain's (soft_tail.py).
 */
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { Armed } from "../engine/resting";
import type { TailMove } from "../engine/tail-moves";
import { bump, ease, mix } from "../engine/time";
import {
  breathes,
  FRIGHT,
  hipsSwing,
  hops,
  HOPS,
  isAfraid,
  RUN,
  runsAndStops,
  SILL,
  sitsDown,
  SITS_DOWN,
  stepsOver,
  walksOn,
  walksPast,
  type Floor,
  type Goes,
} from "./bodies";
import {
  CINDRAKE,
  CINDRAKE_BEHIND,
  COILEMUR,
  COILEMUR_BEHIND,
  PYRANDA,
  PYRANDA_BEHIND,
  VOLTKIT,
  VOLTKIT_BEHIND,
  type Breath,
  type Holds,
} from "./holds";

export interface Act {
  who: Armed;
  facing: Facing;
  seconds: number;
  body: Goes;
  floor?: Floor;
  /** The tail as its owner wants it. */
  wants: readonly TailMove[];
  /** Its slow sway, and how much of that it has: less in a hurry or a fright. */
  breath: Breath;
  sways?: (t: number) => number;
  /** How far its tip goes beside that, in degrees: a flick, a tap, a tremble. */
  plays?: (t: number) => number;
  /** How much of its weight hangs, 0 to 1, where it isn't the usual share. */
  hangs?: (t: number) => number;
  /** Its flame's height against the game's. */
  fire?: (t: number) => number;
  /** The same act told in episode 2's way (engine/tail-moves.ts), to compare. */
  before: { moves: readonly TailMove[]; sway: (t: number) => number };
}
type What = Omit<Act, "who" | "facing" | "breath">;

const at = (pose: TailMove["pose"], when = -9, over?: number): TailMove => ({
  ...{ at: when, pose, over },
});
const slowly = (t: number) => 5 * Math.sin(t * 1.7);

const standing = (it: Holds): What => {
  const wants = [at(it.ease)];
  return {
    ...{ seconds: 6, body: breathes, wants },
    // (And once it flicks, away from its head.)
    plays: (t) => -24 * bump(t, 2.6, 3),
    before: { moves: wants, sway: slowly },
  };
};
const sitting = (it: Holds, who: Armed): What => {
  const wants = [at(it.ease), at(it.floor, SITS_DOWN.to, 0.7)];
  return {
    ...{ seconds: 6, body: sitsDown(who), wants },
    // (Down, its tip taps twice.)
    plays: (t) => 24 * bump(t, 3.2, 3.6) + 16 * bump(t, 3.65, 4),
    hangs: (t) => mix(0.3, 0.55, ease(t, SITS_DOWN.to, SITS_DOWN.to + 0.8)),
    before: { moves: wants, sway: slowly },
  };
};
/** (Its hips swing the tail, once for both its steps.) */
const walking = (it: Holds, body: Goes, more: Partial<What> = {}): What => ({
  ...{ seconds: 5, body, wants: [at(it.walks)] },
  plays: (t) => 14 * hipsSwing(t + 0.06),
  sways: () => 0.25,
  before: { moves: [at(it.walks)], sway: (t) => 10 * hipsSwing(t) },
  ...more,
});
const running = (it: Holds, who: Armed): What => {
  const wants = [at(it.streams), at(it.ease, RUN.stands - 0.1, 0.5)];
  return {
    ...{ seconds: 4.5, body: runsAndStops(who), wants },
    sways: (t) => ease(t, RUN.slows, RUN.stands),
    plays: (t) => 9 * Math.sin(t * 21) * (1 - ease(t, RUN.slows, RUN.stands)),
    before: { moves: wants, sway: (t) => (t < RUN.stands ? 0 : slowly(t)) },
  };
};
const hopping = (it: Holds): What => ({
  ...{ seconds: 4.2, body: hops },
  wants: [at(it.ease), at(it.glad, HOPS[1].on, 0.4)],
  before: { moves: [at(it.ease)], sway: slowly },
});
const afraid = (it: Holds): What => {
  const wants = [
    at(it.ease),
    at(it.startled, FRIGHT.at, 0.14),
    at(it.low, FRIGHT.at + 0.42, 0.6),
  ];
  return {
    ...{ seconds: 5.5, body: isAfraid, wants },
    // (Down, only its tip trembles; then it lifts and sinks with the breath.)
    sways: (t) => 1 - 0.75 * ease(t, FRIGHT.at, FRIGHT.at + 0.4),
    plays: (t) =>
      ease(t, FRIGHT.at + 0.4, FRIGHT.at + 0.9) *
      (2.5 * Math.sin(t * 27) * (1 - ease(t, FRIGHT.calms, FRIGHT.calms + 1)) +
        5 * Math.sin(t * 3.4)),
    hangs: (t) => mix(0.3, 0.5, ease(t, FRIGHT.at + 0.4, FRIGHT.at + 1)),
    fire: (t) =>
      1 +
      0.4 * bump(t, FRIGHT.at, FRIGHT.at + 0.5) -
      0.5 * ease(t, FRIGHT.at + 0.4, FRIGHT.at + 1),
    before: { moves: wants, sway: slowly },
  };
};

/** One's acts from every side, by name. */
function actsOf(who: Armed, holds: Holds, behind: Holds) {
  const all: Record<string, Act> = {};
  for (const [facing, name, it] of [
    ["left", "side", holds],
    ["down", "front", holds],
    ["up", "behind", behind],
  ] as const) {
    const add = (does: string, what: What) =>
      (all[`${who}-${does}-${name}`] = {
        ...{ who, facing, breath: it.breath },
        ...what,
      });
    add("stands", standing(it));
    add("sits", sitting(it, who));
    add(
      "walks",
      walking(it, facing === "left" ? walksPast(who) : walksOn(facing)),
    );
    add("hops", hopping(it));
    add("fears", afraid(it));
    if (facing !== "left") continue;
    // Seen from where one sees them: from the side.
    add("runs", running(it, who));
    add("sill", walking(it, stepsOver(who), { floor: SILL, seconds: 4 }));
  }
  return all;
}

export const ACTS: Record<string, Act> = {
  ...actsOf("pyranda", PYRANDA, PYRANDA_BEHIND),
  ...actsOf("voltkit", VOLTKIT, VOLTKIT_BEHIND),
  ...actsOf("cindrake", CINDRAKE, CINDRAKE_BEHIND),
  ...actsOf("coilemur", COILEMUR, COILEMUR_BEHIND),
};
