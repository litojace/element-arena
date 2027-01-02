// Fawnfare's acts: moves with a beginning and an end, told as key poses and
// eased from one to the next.
//
// - getUp: its rump first. It gathers itself, its hind legs push the rump up
//   while it kneels on its knees, then one foreleg steps out and the other,
//   and it finds its balance. The order is the one cattle are recorded in
//   (hindquarters first, both forefeet last: the ethogram in PMC7142598);
//   no source was found for deer themselves. lieDown is the same backwards.
// - startle: a jump on the spot, a moment frozen with its tail up, and down
//   flat in hiding.
// - stretch: leaning into its forelegs, neck out, one hind leg drawn out
//   long behind it.
import type { Stage, View } from "./anatomy";
import { BODY_PLANS } from "./body-plan";
import { LEG_NAMES, type LegPose } from "./legs";
import { chinDown, lie } from "./lying";
import { deg, smooth, standing, type Pose } from "./pose";
import { mixPose } from "./pose-mix";

interface ActInput {
  stage: Stage;
  view: View;
  t: number;
  reduced?: boolean;
}
/** A pose it passes through, `at` this moment (s). */
interface Key {
  at: number;
  /** Changes a standing pose into this one. */
  make(pose: Pose, stage: Stage, view: View): void;
}

/** Kneeling: how far its rump is over its chest, and how low that is. */
const KNEEL = { pitch: -24, down: 9.5 };
/** A foreleg resting on its knee, the hoof behind it, sole up. */
const ON_KNEE: LegPose = { f: -16, h: -0.9, out: 0, toe: deg(150) };

/** How much longer a stage's legs are than a newborn's. */
const taller = (stage: Stage) =>
  BODY_PLANS[stage].fore.top.h - BODY_PLANS.newborn.fore.top.h;

function kneel(pose: Pose, stage: Stage, lean: number) {
  pose.body.pitch = deg(KNEEL.pitch);
  pose.body.h -= KNEEL.down + taller(stage) * 0.5;
  pose.body.side = lean;
  pose.neck.turn = -deg(14);
  pose.legs.foreL = { ...ON_KNEE };
  pose.legs.foreR = { ...ON_KNEE, f: -14 };
  pose.tail = -deg(10);
}

const GET_UP: readonly Key[] = [
  { at: 0, make: lie },
  {
    at: 0.28,
    make(pose, stage) {
      lie(pose, stage);
      pose.body.f = 3;
      pose.neck.turn = deg(22);
      pose.ears.left = pose.ears.right = -deg(10);
    },
  },
  {
    // Its hind hooves come round under it, clear of the ground.
    at: 0.5,
    make(pose, stage) {
      kneel(pose, stage, 0);
      pose.body.pitch = deg(-11);
      pose.body.h -= 3;
      pose.neck.turn = deg(6);
      pose.legs.hindL = { f: 3, h: 4, out: 1, toe: -deg(36) };
      pose.legs.hindR = { f: 5, h: 4, out: 1, toe: -deg(36) };
    },
  },
  { at: 0.72, make: (pose, stage) => kneel(pose, stage, -1) },
  { at: 0.9, make: (pose, stage) => kneel(pose, stage, 1.2) },
  {
    at: 1.03,
    make(pose, stage) {
      kneel(pose, stage, 1.1);
      pose.body.pitch = deg(-21);
      pose.body.h += 1.5;
      pose.legs.foreL = { f: -7, h: 7, out: 0.5, toe: deg(70) };
    },
  },
  {
    at: 1.16,
    make(pose, stage) {
      kneel(pose, stage, 1);
      pose.body.pitch = deg(-16);
      pose.body.h = -5;
      pose.legs.foreL = { f: 4, h: 0, out: 1, toe: 0 };
      pose.legs.foreR = { f: -9, h: 3, out: 0, toe: deg(85) };
    },
  },
  {
    at: 1.29,
    make(pose) {
      pose.body.pitch = deg(-8);
      pose.body.h = -3.5;
      pose.body.side = -0.3;
      pose.legs.foreL = { f: 4, h: 0, out: 1.5, toe: 0 };
      pose.legs.foreR = { f: -6, h: 6, out: 1, toe: deg(45) };
    },
  },
  {
    at: 1.42,
    make(pose) {
      pose.body.h = -2.5;
      pose.body.side = -1.4;
      pose.body.roll = -deg(2);
      pose.legs.foreL = { f: 4, h: 0, out: 2, toe: 0 };
      pose.legs.foreR = { f: -3, h: 0, out: 2, toe: 0 };
    },
  },
  {
    at: 1.62,
    make(pose) {
      pose.body.side = 0.8;
      pose.body.roll = deg(1.2);
      pose.neck.turn = -deg(4);
    },
  },
  { at: 1.85, make: () => {} },
];

/** In the air, then stiff on its splayed legs. */
function alarmed(pose: Pose, view: View) {
  pose.neck.turn = -deg(10);
  pose.neck.long = 1.06;
  pose.ears.left = pose.ears.right = deg(16);
  if (view === "left") pose.tail = -deg(70);
  pose.legs.foreL.f += 4;
  pose.legs.foreR.f += 3;
  pose.legs.hindL.f -= 4;
  pose.legs.hindR.f -= 3;
  for (const leg of LEG_NAMES) pose.legs[leg].out = 2;
}
const STARTLE: readonly Key[] = [
  { at: 0, make: () => {} },
  {
    at: 0.07,
    make(pose) {
      pose.body.h = -3;
      pose.ears.left = pose.ears.right = deg(12);
    },
  },
  {
    at: 0.2,
    make(pose, _stage, view) {
      alarmed(pose, view);
      pose.root.h = 10;
      pose.body.sy = 1.03;
      for (const leg of LEG_NAMES) pose.legs[leg].toe = deg(24);
    },
  },
  {
    at: 0.33,
    make(pose, _stage, view) {
      alarmed(pose, view);
      pose.body.h = -3;
    },
  },
  { at: 0.42, make: (pose, _stage, view) => alarmed(pose, view) },
  { at: 0.66, make: (pose, _stage, view) => alarmed(pose, view) },
  {
    // Its legs fold up under it as it drops.
    at: 0.8,
    make(pose, _stage, view) {
      alarmed(pose, view);
      pose.body.h = -13;
      pose.neck.turn = deg(38);
      for (const leg of ["foreL", "foreR"] as const)
        pose.legs[leg] = { f: -6, h: 6, out: 1, toe: deg(80) };
      for (const leg of ["hindL", "hindR"] as const)
        pose.legs[leg] = { f: 4, h: 4, out: 2, toe: -deg(40) };
    },
  },
  {
    at: 0.94,
    make(pose, stage, view) {
      lie(pose, stage);
      chinDown(pose, view, 1);
      pose.tail -= deg(20);
    },
  },
];

function reachOut(pose: Pose, more: number) {
  pose.body.f = 4;
  pose.body.h = -2 - more;
  pose.body.pitch = deg(-3);
  pose.neck.turn = deg(20);
  pose.neck.long = 1.06 + 0.03 * more;
  pose.ears.left = pose.ears.right = -deg(12);
  pose.legs.foreL.f = 5;
  pose.legs.foreR.f = 0;
  pose.legs.hindL = { f: -13 - more, h: 2, out: 0, toe: deg(42) };
  pose.tail = -deg(16);
}
const STRETCH: readonly Key[] = [
  { at: 0, make: () => {} },
  {
    at: 0.25,
    make(pose) {
      pose.body.f = 2;
      pose.legs.hindL = { f: -5, h: 6, out: 0, toe: deg(36) };
    },
  },
  { at: 0.7, make: (pose) => reachOut(pose, 0) },
  { at: 1.25, make: (pose) => reachOut(pose, 1) },
  {
    at: 1.6,
    make(pose) {
      pose.legs.hindL = { f: -5, h: 5, out: 0, toe: deg(30) };
    },
  },
  { at: 1.85, make: () => {} },
];

const lasts = (keys: readonly Key[]) => keys[keys.length - 1].at;
/** How long each act takes (s). */
export const ACT_SECONDS = {
  getUp: lasts(GET_UP),
  lieDown: lasts(GET_UP),
  startle: lasts(STARTLE),
  stretch: lasts(STRETCH),
};

/** Put `pose` where an act is at `t`. */
function play(keys: readonly Key[], pose: Pose, t: number, input: ActInput) {
  const made = (key: Key) => {
    const own = standing(pose.expression);
    key.make(own, input.stage, input.view);
    return own;
  };
  const next = keys.findIndex((key) => key.at > t);
  const here =
    next < 0
      ? made(keys[keys.length - 1])
      : next === 0
        ? made(keys[0])
        : mixPose(
            made(keys[next - 1]),
            made(keys[next]),
            smooth(
              (t - keys[next - 1].at) / (keys[next].at - keys[next - 1].at),
            ),
          );
  Object.assign(pose, here);
}

type Act = (pose: Pose, input: ActInput) => void;
/** Reduce motion shows where an act ends; a stretch, at its fullest. */
export const ACTS = {
  getUp: (pose, input) =>
    play(GET_UP, pose, input.reduced ? ACT_SECONDS.getUp : input.t, input),
  lieDown: (pose, input) =>
    play(
      GET_UP,
      pose,
      input.reduced ? 0 : ACT_SECONDS.lieDown - input.t,
      input,
    ),
  startle: (pose, input) =>
    play(STARTLE, pose, input.reduced ? ACT_SECONDS.startle : input.t, input),
  stretch: (pose, input) =>
    play(STRETCH, pose, input.reduced ? 0.7 : input.t, input),
} satisfies Record<string, Act>;
