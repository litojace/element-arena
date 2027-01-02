// Fawnfare's moves, as numbers: how far each joint turns, lifts or swells at
// a moment, worked out on its skeleton (body-plan.ts), so a pose is the same
// pose from every side. Nothing is drawn here; placement.ts turns a pose into
// where each piece goes, and the rig shows them.
//
// It moves as a fawn does, never as a person: it has no hands.
//
// - stand: its weight over four long legs; the newborn's tremble a little.
// - walk: a four-beat walk, a trot when it goes fast (gait.ts).
// - hum: standing, its head raised, its eyes shut, its throat swelling with
//   each note, its ears eased out to the sides.
// - rest: lying folded, its head up: how a fawn sits down. sleep: the same,
//   its chin on the ground before it.
// - hide: what a frightened fawn does: down flat where it is, neck out,
//   ears back, still. peek: its head comes up again and one ear turns.
// - sniff: its neck reaching out to somebody, one foreleg off the ground.
// - skitter: backing off in short hops.
// - headbutt: a crouch, then a lunge leading with the fork, a small squash
//   on contact, and back. bump: a headbutt landed, and stayed in: its brow
//   resting on whoever took it, the buds up ("DO!").
//
// Breathing and blinking run under every pose. Reduce motion keeps the
// pose but stills both.
import { SHY_START } from "../../../../../packages/shared/src/story/shy-start";
import type { Stage, View } from "./anatomy";
import { BODY_PLANS } from "./body-plan";
import { FACES, type Expression } from "./face";
import { bodyAt, gaitAt, hoofAt, strolling, type Going } from "./gait";
import { LEG_NAMES, STANDS, type LegName, type LegPose } from "./legs";

export const FAWN_MOVES = [
  "stand",
  "walk",
  "hum",
  "rest",
  "sleep",
  "hide",
  "peek",
  "sniff",
  "skitter",
  "headbutt",
  "bump",
] as const;
export type FawnMove = (typeof FAWN_MOVES)[number];

/** The expression each move wears unless it is given one. */
export const MOVE_FACE: Record<FawnMove, Expression> = {
  stand: "calm",
  walk: "calm",
  hum: "humming",
  rest: "calm",
  sleep: "blink",
  hide: "scared",
  peek: "curious",
  sniff: "curious",
  skitter: "scared",
  headbutt: "determined",
  bump: "happy",
};

/** How long a headbutt takes, crouch to recovery (seconds). */
export const HEADBUTT_SECONDS = 0.7;

export interface FawnPoseInput {
  move: FawnMove;
  stage: Stage;
  view: View;
  /** Seconds since the move began (a walk's stride, a headbutt's beat). */
  t: number;
  /** The scene's clock in seconds (breathing, blinking). */
  time: number;
  /** How far and fast it goes (going.ts); its own pace where nobody says. */
  going?: Going;
  expression?: Expression;
  /** It presses its eyes shut, whatever the rest of its face does. */
  eyesShut?: boolean;
  /** Reduce motion (the player's switch, reduced-motion.ts). */
  reduced?: boolean;
  /** Keeps two Fawnfares from blinking together. */
  seed?: number;
}

/** A pose: every joint's move at one moment. Angles in radians. */
export interface Pose {
  /** The face's parts, and the eyes on their own (a blink swaps only them). */
  expression: Expression;
  eyes: Expression;
  /** The whole creature off the ground (a hop), and forward. */
  root: { f: number; h: number };
  /**
   * The body: forward, up, its nose up (`pitch`), over to a side of the
   * picture (`side`, `roll`: front and back views), and its breath (sx, sy).
   */
  body: {
    f: number;
    h: number;
    pitch: number;
    side: number;
    roll: number;
    sx: number;
    sy: number;
  };
  /** The neck turned forward and down (+) or back, and drawn out (1: not). */
  neck: { turn: number; long: number };
  /** Its throat swelling with a note, 0 to 1. */
  throat: { full: number };
  /** The head on the neck: its own turn (side view: + its nose up; else + to
   *  the picture's right), and a move in the picture. */
  head: { dx: number; dy: number; rot: number };
  /** Its ears over the expression's: lifted (+) or eased down (−). */
  ears: { left: number; right: number };
  /** The fork's own bob on the head, and the tail's swing. */
  fork: number;
  tail: number;
  legs: Record<LegName, LegPose>;
}

const deg = (d: number) => (d * Math.PI) / 180;
const TAU = 2 * Math.PI;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
/** A steady pseudo-random number in [0, 1) for a whole number. */
const hash = (k: number) => {
  const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** One breath, 0 (out) to 1 (in): a newborn breathes a little faster. */
export function breath(stage: Stage, time: number) {
  const period = stage === "newborn" ? 2.1 : 2.5;
  return (1 - Math.cos((TAU * time) / period)) / 2;
}

/** How long a blink shuts the eyes (seconds). */
export const BLINK_SECONDS = 0.1;
/**
 * Whether its eyes are shut in a blink now: one blink in each 4-second
 * window, at a steady random moment half a second to one and a half in, so
 * blinks come 3 to 5 seconds apart.
 */
export function blinking(time: number, seed = 0) {
  const k = Math.floor(time / 4);
  const at = k * 4 + 0.5 + hash(k + seed * 101);
  return time >= at && time < at + BLINK_SECONDS;
}

/** A pose at rest: standing, every joint as drawn. */
function standing(expression: Expression): Pose {
  return {
    expression,
    eyes: expression,
    root: { f: 0, h: 0 },
    body: { f: 0, h: 0, pitch: 0, side: 0, roll: 0, sx: 1, sy: 1 },
    neck: { turn: 0, long: 1 },
    throat: { full: 0 },
    head: { dx: 0, dy: 0, rot: 0 },
    ears: { left: 0, right: 0 },
    fork: 0,
    tail: 0,
    // The far pair a little off the near one: four legs to see, never two.
    legs: {
      hindL: { ...STANDS },
      hindR: { ...STANDS, f: 7 },
      foreL: { ...STANDS },
      foreR: { ...STANDS, f: -6 },
    },
  };
}

/** The pose at a moment. */
export function fawnPose(input: FawnPoseInput): Pose {
  const { move, stage, time, reduced } = input;
  const expression = input.expression ?? MOVE_FACE[move];
  const pose = standing(expression);
  MOVES[move](pose, input);
  if (!reduced) {
    const b = breath(stage, time);
    pose.body.sx *= 1 + 0.008 * b;
    pose.body.sy *= 1 + 0.02 * b;
    pose.head.dy -= 0.9 * b;
    if ("open" in FACES[expression].eyes && blinking(time, input.seed))
      pose.eyes = "blink";
  }
  if (input.eyesShut) pose.eyes = "blink";
  return pose;
}

type Move = (pose: Pose, input: FawnPoseInput) => void;
const MOVES: Record<FawnMove, Move> = {
  stand(pose, { stage, time, reduced }) {
    if (reduced) return;
    // A newborn on its legs: they tremble, and it finds its balance.
    const shaky = BODY_PLANS[stage].wobbly;
    pose.body.side += 0.5 * shaky * Math.sin(TAU * 0.55 * time);
    pose.body.roll += deg(0.7) * shaky * Math.sin(TAU * 0.55 * time);
    pose.ears.right += earFlick(time);
  },
  walk,
  hum,
  rest(pose, { stage, time, reduced }) {
    lie(pose, stage);
    if (!reduced) pose.ears.left += earFlick(time + 1.3);
  },
  sleep(pose, { stage, view }) {
    lie(pose, stage);
    chinDown(pose, view, 0.62);
    pose.ears.left -= deg(14);
    pose.ears.right -= deg(14);
  },
  hide(pose, { stage, view }) {
    lie(pose, stage);
    chinDown(pose, view, 1);
    pose.tail -= deg(20);
  },
  peek(pose, { stage }) {
    lie(pose, stage);
    pose.neck.turn += deg(30);
    pose.neck.long = 0.86;
    pose.ears.right += deg(26);
  },
  sniff(pose, { view }) {
    pose.neck.turn += deg(44);
    bow(pose, view, -deg(6));
    pose.body.f += 2;
    pose.body.pitch -= deg(3);
    pose.legs.foreL = { f: 3, h: 7, out: 0, toe: deg(50) };
    pose.tail += deg(8);
  },
  skitter(pose, { t, reduced }) {
    if (reduced) return;
    const u = (t % HOP.seconds) / HOP.seconds;
    const up = Math.sin(Math.PI * u);
    pose.root.h += HOP.height * up;
    pose.body.sy *= 0.97 + 0.05 * up;
    pose.body.pitch += deg(5 * up);
    pose.fork += deg(5 * Math.cos(TAU * u));
    pose.tail += deg(14 * up);
    for (const leg of LEG_NAMES) {
      pose.legs[leg].h += 2.5 * up;
      pose.legs[leg].toe += deg(30 * up);
    }
  },
  headbutt,
  bump(pose, { view }) {
    leanIn(pose, view, 1);
    if (view === "left") pose.fork += deg(BUMP.buds);
  },
};

/** One hop back (s), and how high (art units). */
export const HOP = { seconds: SHY_START.hop.seconds, height: 9 };

/** An ear turned to a sound, now and then (radians). */
function earFlick(time: number) {
  const u = (time % 3.7) / 0.34;
  return u < 1 ? deg(13) * Math.sin(Math.PI * u) : 0;
}

function walk(pose: Pose, { stage, view, t, going }: FawnPoseInput) {
  const { rounds, pace } = going ?? strolling(stage, t);
  const gait = gaitAt(stage, pace);
  for (const leg of LEG_NAMES) pose.legs[leg] = hoofAt(gait, leg, rounds);
  const b = bodyAt(gait, rounds);
  pose.body.h -= b.drop;
  pose.body.pitch += b.pitch;
  pose.body.roll += b.roll;
  pose.body.side += b.side;
  pose.neck.turn += b.nod;
  pose.head.rot += view === "left" ? -b.nod * 0.7 : -b.roll * 0.6;
  pose.fork += b.nod * 1.6;
  pose.tail += deg(13) * b.swing;
}

/** Head up, eyes shut, singing through its throat. */
function hum(pose: Pose, { view, t, reduced }: FawnPoseInput) {
  const beat = reduced ? 0.5 : (1 - Math.cos((TAU * t) / 0.8)) / 2;
  const sway = reduced ? 0 : Math.sin((TAU * t) / 1.6);
  pose.neck.turn -= deg(7);
  pose.neck.long = 1.09 + 0.07 * beat;
  pose.throat.full = beat;
  pose.body.h += 0.6 * beat;
  pose.body.pitch += deg(2);
  if (view === "left") pose.head.rot += deg(14 + 4 * sway);
  else {
    pose.head.dy -= 2.5;
    pose.head.rot += deg(4 * sway);
  }
  for (const side of ["left", "right"] as const)
    pose.ears[side] -= deg(12 - 9 * beat);
  pose.fork += deg(2.5) * sway;
  pose.tail += deg(5) * sway;
}

/** A folded foreleg's hoof, its sole up behind it (degrees). */
const FOLDED_UNDER = 150;
/** How far down it lies: its haunch and its chest on the ground. */
const LIES_AT = 22.5;
/** Down on the ground, its legs folded under it. */
function lie(pose: Pose, stage: Stage) {
  const { fore } = BODY_PLANS[stage];
  // A longer leg stands it higher, and it lies down as low.
  const down = LIES_AT + (fore.top.h - BODY_PLANS.newborn.fore.top.h);
  pose.body.h -= down;
  pose.body.sx *= 1.03;
  // The knees forward on the ground, the hooves back under the chest; the
  // hocks back, the hind hooves forward under the belly.
  const knees = { h: -0.9, out: 0, toe: deg(FOLDED_UNDER) },
    hocks = { h: -0.9, out: 2, toe: -deg(82) };
  pose.legs.foreL = { ...knees, f: -1 };
  pose.legs.foreR = { ...knees, f: -0.2 };
  pose.legs.hindL = { ...hocks, f: 4.9 };
  pose.legs.hindR = { ...hocks, f: 4.2 };
  pose.tail -= deg(24);
}

/** Its chin on the ground before it, its neck drawn out by `long`. */
function chinDown(pose: Pose, view: View, long: number) {
  pose.neck.turn += deg(84);
  pose.neck.long = long;
  bow(pose, view, deg(2));
}

/** Its head bowed by `angle`: its nose down from the side, from in front and
 *  from behind the whole head lower, never rolled over. */
function bow(pose: Pose, view: View, angle: number) {
  if (view === "left") pose.head.rot -= angle;
  else pose.head.dy += BOWED * Math.sin(angle);
}
/** How far its head comes down seen from in front, bowed right over. */
const BOWED = 12;

/**
 * The bump, seen from the side: its head laid on a friend. The neck reaches
 * out and the head bows, so the brow leads and the muzzle points down at the
 * other's feet; the buds turn back up, past the brow. All four hooves stay
 * on the ground: it leans, it doesn't push.
 */
const BUMP = { neck: 42, bow: 36, lean: 4, buds: 42 } as const;
function leanIn(pose: Pose, view: View, k: number) {
  pose.neck.turn += deg(BUMP.neck) * k;
  bow(pose, view, deg(BUMP.bow) * k);
  pose.body.f += BUMP.lean * k;
  pose.body.pitch -= deg(3) * k;
}

function headbutt(pose: Pose, { t, view }: FawnPoseInput) {
  const u = t / HEADBUTT_SECONDS;
  const back = smooth((u - 0.72) / 0.28);
  const crouch = smooth(u / 0.4) * (1 - back);
  const lunge = smooth((u - 0.4) / 0.2) * (1 - back);
  // The squash on contact, in and out.
  const hit = Math.max(0, 1 - Math.abs(u - 0.64) / 0.08);
  pose.body.h -= 4 * crouch;
  pose.body.sx *= 1 + 0.05 * hit;
  pose.body.sy *= 1 - 0.05 * hit;
  // It draws back on its haunches, then goes in over its forelegs.
  pose.body.f += 9 * lunge - 4 * crouch * (1 - lunge);
  pose.neck.turn += deg(16 * crouch + 26 * lunge);
  bow(pose, view, deg(12 * crouch + 20 * lunge));
  pose.ears.left -= deg(14 * crouch);
  pose.ears.right -= deg(14 * crouch);
  for (const leg of ["foreL", "foreR"] as const) pose.legs[leg].f += 9 * lunge;
}
