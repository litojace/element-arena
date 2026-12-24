// Fawnfare's poses (DESIGN.md, "The four poses") and its standing
// rest, as numbers: how far each joint turns, lifts or swells at a moment.
// Nothing is drawn here; placement.ts turns a pose into where each piece
// goes, and the rig shows them.
//
// - walk: the wobble-walk. Legs step in diagonal pairs with a short stride;
//   the newborn's knees dip in and its body sways side to side (2–3°).
//   The fork bobs a beat behind the head; the bell tail swings. After "DO!"
//   (the tuned stage) the same walk, steady: a trot.
// - hum: sitting back, both forelegs raised to its mouth, eyes shut, its
//   body rising and falling with the hum.
// - headbutt: a crouch, then a lunge leading with the fork, a small squash
//   on contact, and back.
// - bump: a headbutt landed, and stayed in: its head bowed, its brow
//   resting on whoever took it, the buds up ("DO!").
// - hush: sitting, both hooves over its mouth, small; scoot: the same,
//   backing off in short hops; peek: one hoof comes down ("Shh"); offer:
//   that hoof, held out to whoever is there.
// - sit: hind legs folded under the haunches, forelegs straight, the tail
//   curled forward. Its rest in the Plaza and the comic.
//
// Breathing and blinking run under every pose. Reduce motion keeps the
// pose but stills both (DESIGN.md: no breathing, no blink).
import { SHY_START } from "../../../../../packages/shared/src/story/shy-start";
import { STAGES, type Stage, type View } from "./anatomy";
import { FACES, type Expression } from "./face";

export type FawnMove =
  | "stand"
  | "walk"
  | "hum"
  | "headbutt"
  | "bump"
  | "sit"
  | "hush"
  | "scoot"
  | "peek"
  | "offer";
export const FAWN_MOVES: readonly FawnMove[] = [
  "stand",
  "walk",
  "hum",
  "headbutt",
  "bump",
  "sit",
  "hush",
  "scoot",
  "peek",
  "offer",
];

/** The expression each move wears unless it is given one. */
export const MOVE_FACE: Record<FawnMove, Expression> = {
  stand: "calm",
  walk: "calm",
  hum: "humming",
  headbutt: "determined",
  bump: "happy",
  sit: "calm",
  hush: "scared",
  scoot: "scared",
  peek: "curious",
  offer: "curious",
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
  expression?: Expression;
  /** It presses its eyes shut, whatever the rest of its face does. */
  eyesShut?: boolean;
  /** Reduce motion (the player's switch, reduced-motion.ts). */
  reduced?: boolean;
  /** Keeps two Fawnfares from blinking together. */
  seed?: number;
}

type Pt = [number, number];
/** A leg in a pose. */
export type LegPose =
  /** Its hoof stays on the ground, moved by (dx, -lift). */
  | { kind: "plant"; dx: number; lift: number }
  /** Turned about its top by `rot` (radians) and stretched by `sy`. */
  | { kind: "turn"; rot: number; sy: number }
  /**
   * Folded under the haunch (side view): its folded piece, upright, its
   * hoof flat on the ground wherever the body sits.
   */
  | { kind: "fold" }
  /**
   * Raised, its hoof reaching the mouth (moved by `by`); drawn in front of
   * the head with its round shoulder.
   */
  | { kind: "reach"; by: Pt }
  /** Out of sight (a raised leg behind the head, from behind). */
  | { kind: "hidden" };

/** A pose: every joint's move at one moment. Angles in radians. */
export interface Pose {
  /** The face's parts, and the eyes on their own (a blink swaps only them). */
  expression: Expression;
  eyes: Expression;
  /** The whole creature, turning about the ground under its middle. */
  root: { dx: number; dy: number; rot: number };
  /** The body, turning about its seat, and its breath (sx, sy). */
  body: { dx: number; dy: number; rot: number; sx: number; sy: number };
  /** The head and all on it, about the top of the neck. */
  head: { dx: number; dy: number; rot: number };
  /**
   * The neck reaching out (side view), 0 to 1: it fills out as it goes, and
   * the ruff sits round its middle instead of under the head.
   */
  reach: number;
  /** The fork's own bob on the head, and the tail's swing. */
  fork: number;
  tail: number;
  legs: Record<string, LegPose>;
}

const deg = (d: number) => (d * Math.PI) / 180;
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
  return (1 - Math.cos((2 * Math.PI * time) / period)) / 2;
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

/** The legs as they stand, every hoof on the ground. */
function planted(view: View): Record<string, LegPose> {
  const parts =
    view === "left"
      ? ["legFarHind", "legFarFore", "legNearFore", "legNearHind"]
      : ["legHindL", "legHindR", "legForeL", "legForeR"];
  return Object.fromEntries(
    parts.map((p) => [p, { kind: "plant", dx: 0, lift: 0 } as LegPose]),
  );
}

/** A pose at rest: standing, every joint as drawn. */
function rest(expression: Expression, view: View): Pose {
  return {
    expression,
    eyes: expression,
    root: { dx: 0, dy: 0, rot: 0 },
    body: { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 },
    head: { dx: 0, dy: 0, rot: 0 },
    reach: 0,
    fork: 0,
    tail: 0,
    legs: planted(view),
  };
}

/** The pose at a moment. */
export function fawnPose(input: FawnPoseInput): Pose {
  const { move, stage, view, t, time, reduced } = input;
  const expression = input.expression ?? MOVE_FACE[move];
  const pose = rest(expression, view);
  if (move === "walk") walk(pose, stage, view, t);
  else if (move === "sit" || move === "hum") sit(pose, stage, view);
  if (move === "hum") hum(pose, view, t, reduced);
  if (move === "headbutt") headbutt(pose, view, t);
  if (move === "bump") bump(pose, view);
  if (move === "hush" || move === "scoot" || move === "peek") {
    sit(pose, stage, view);
    hush(pose, view, move === "peek");
    if (move === "scoot" && !reduced) scoot(pose, view, t);
  }
  if (move === "offer") {
    sit(pose, stage, view);
    offer(pose, view);
  }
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

/** The diagonal pairs: the first steps while the second plants. */
const PAIRS: Record<View, [string[], string[]]> = {
  down: [
    ["legForeL", "legHindR"],
    ["legForeR", "legHindL"],
  ],
  left: [
    ["legNearFore", "legFarHind"],
    ["legFarFore", "legNearHind"],
  ],
  up: [
    ["legForeL", "legHindR"],
    ["legForeR", "legHindL"],
  ],
};

function walk(pose: Pose, stage: Stage, view: View, t: number) {
  const { wob } = STAGES[stage];
  const period = stage === "newborn" ? 0.64 : 0.5;
  const p = (2 * Math.PI * t) / period;
  const s = Math.sin(p),
    c = Math.cos(p);
  const [a, b] = PAIRS[view];
  for (const [group, sign] of [
    [a, 1],
    [b, -1],
  ] as const)
    for (const leg of group) {
      // Lifted while it swings forward.
      const up = Math.max(0, sign * c);
      if (view === "left")
        pose.legs[leg] = { kind: "plant", dx: -sign * 4 * s, lift: 2.6 * up };
      else {
        // The newborn's knees dip in on each step.
        const inward = leg.endsWith("L") ? 1 : -1;
        const dip = leg.startsWith("legFore") ? inward * wob * 0.9 * up : 0;
        pose.legs[leg] = { kind: "plant", dx: dip, lift: 2.2 * up };
      }
    }
  const bob = (1 - Math.cos(2 * p)) / 2;
  pose.body.dy -= 0.9 * bob;
  if (view === "left") {
    pose.root.rot += deg(0.8 * wob * s);
    pose.head.rot += deg(2 * Math.sin(2 * p - 0.6));
  } else {
    // The sway: 2–3° for the newborn, a little for the steady trot.
    pose.root.rot += deg(2.6 * s * (0.25 + 0.75 * wob));
    pose.head.rot -= deg(1.2 * s);
  }
  pose.head.dy -= 0.5 * bob;
  pose.fork += deg(4 * Math.sin(2 * p - 1.2));
  pose.tail += deg(14 * s);
}

function sit(pose: Pose, stage: Stage, view: View) {
  const { wob } = STAGES[stage];
  if (view === "left") {
    // The rump down on the ground and the chest up, about the hip; the
    // hind legs folded under the haunch, hooves flat on the ground; the
    // forelegs straight; the head upright.
    pose.body.rot += deg(14);
    pose.body.dy += 10;
    pose.legs.legNearHind = { kind: "fold" };
    pose.legs.legFarHind = { kind: "fold" };
    pose.head.rot -= deg(12);
    pose.tail -= deg(28);
    return;
  }
  // From behind it sits a little higher, so its folded legs show.
  pose.body.dy += view === "down" ? 7 : 5;
  pose.body.sx *= 1.03;
  pose.body.sy *= 0.97;
  // The folded hind legs show as hooves set out at the sides, on the
  // ground: a little forward (toward us) from the front, under the rump
  // from behind.
  for (const [leg, s] of [
    ["legHindL", -1],
    ["legHindR", 1],
  ] as const)
    pose.legs[leg] = {
      kind: "plant",
      // Behind, only the steady stance splays a little: the newborn's
      // hooves already stand apart, and further would tip them.
      dx: s * (view === "down" ? 6 : 3 * (1 - wob)),
      lift: view === "down" ? -4 : 0,
    };
  if (view === "up") pose.tail -= deg(12);
}

function hum(pose: Pose, view: View, t: number, reduced?: boolean) {
  // Its body rises and falls with the hum; the head sways with it.
  const beat = reduced ? 0 : (1 - Math.cos((2 * Math.PI * t) / 0.8)) / 2;
  pose.body.dy -= 0.7 * beat;
  pose.head.rot += reduced ? 0 : deg(2 * Math.sin((2 * Math.PI * t) / 1.6));
  if (view === "down") {
    // Crossed in front of the mouth.
    pose.legs.legForeL = { kind: "reach", by: [4, 1] };
    pose.legs.legForeR = { kind: "reach", by: [-4, 3] };
  } else if (view === "left") {
    // The head bows and draws in to meet them.
    pose.head.rot -= deg(16);
    pose.head.dx += 10;
    pose.head.dy += 6;
    pose.legs.legNearFore = { kind: "reach", by: [3, 4] };
    pose.legs.legFarFore = { kind: "reach", by: [7, 1] };
  } else {
    // From behind, the raised forelegs are in front of its face.
    pose.legs.legForeL = { kind: "hidden" };
    pose.legs.legForeR = { kind: "hidden" };
  }
}

/** Both hooves over its mouth, small; `peeks`: one of them comes down. */
function hush(pose: Pose, view: View, peeks: boolean) {
  const straight = { ...pose.legs };
  hum(pose, view, 0, true);
  if (peeks) {
    const down = view === "left" ? "legNearFore" : "legForeL";
    pose.legs[down] = straight[down];
  } else pose.head.dy += 2.5;
  // In profile its muzzle draws in to them: hooves on the mouth, not the chin.
  if (view === "left") {
    pose.head.dx += 7;
    pose.head.dy += 2;
    for (const leg of ["legNearFore", "legFarFore"]) {
      const l = pose.legs[leg];
      if (l?.kind === "reach") l.by = [l.by[0] - 3, l.by[1] - 3];
    }
  }
}

/** Where its hooves are as it holds one out in profile, from its mouth. */
const OFFER = { out: [-12, 31], kept: [4, 0] } as const;
/** One hoof still at its mouth, the other held out, low, to a friend. */
function offer(pose: Pose, view: View) {
  hush(pose, view, true);
  if (view !== "left") return;
  pose.legs.legFarFore = { kind: "reach", by: [...OFFER.kept] };
  pose.legs.legNearFore = { kind: "reach", by: [...OFFER.out] };
}

/** One hop back on its haunches (s), and how high (art units). */
export const HOP = { seconds: SHY_START.hop.seconds, height: 9 };
/** Backing off in short hops: hooves at its mouth, it has no others free. */
function scoot(pose: Pose, view: View, t: number) {
  const u = (t % HOP.seconds) / HOP.seconds;
  const up = Math.sin(Math.PI * u);
  pose.root.dy -= HOP.height * up;
  pose.body.sy *= 0.96 + 0.07 * up;
  pose.fork += deg(5 * Math.cos(2 * Math.PI * u));
  pose.tail += deg(12 * up);
  if (view === "left") pose.root.rot += deg(4 * up);
}

/**
 * The bump, seen from the side: its head laid on a friend. The head bows
 * and tucks its chin, so the brow leads and the muzzle points down at the
 * other's feet; the buds turn back up, past the brow. All four hooves stay
 * on the ground, the forelegs a little ahead: it leans, it doesn't push.
 */
const BUMP = {
  head: { turn: 34, out: 21, down: 16 },
  chest: 6,
  buds: 42,
  forelegs: 4,
} as const;
function bump(pose: Pose, view: View) {
  if (view !== "left") {
    pose.head.dy += 9;
    return;
  }
  pose.body.rot -= deg(BUMP.chest);
  pose.head.rot -= deg(BUMP.head.turn);
  pose.head.dx -= BUMP.head.out;
  pose.head.dy += BUMP.head.down;
  pose.reach = 1;
  pose.fork += deg(BUMP.buds);
  for (const leg of ["legNearFore", "legFarFore"])
    pose.legs[leg] = { kind: "plant", dx: -BUMP.forelegs, lift: 0 };
}

function headbutt(pose: Pose, view: View, t: number) {
  const u = t / HEADBUTT_SECONDS;
  const back = smooth((u - 0.72) / 0.28);
  const crouch = smooth(u / 0.4) * (1 - back);
  const lunge = smooth((u - 0.4) / 0.2) * (1 - back);
  // The squash on contact, in and out.
  const hit = Math.max(0, 1 - Math.abs(u - 0.64) / 0.08);
  pose.body.dy += 3 * crouch;
  pose.body.sx *= 1 + 0.06 * hit;
  pose.body.sy *= 1 - 0.06 * hit;
  if (view === "left") {
    // Forward is to the left: the head down, leading with the fork.
    pose.root.dx -= 12 * lunge;
    pose.head.rot -= deg(10 * crouch + 8 * lunge);
    pose.head.dx -= 2 * lunge + 1.5 * hit;
    for (const leg of ["legNearHind", "legFarHind"])
      // The hind legs push off: they stay behind as it lunges.
      pose.legs[leg] = { kind: "plant", dx: 12 * lunge, lift: 0 };
  } else {
    const toward = view === "down" ? 1 : -1;
    pose.root.dy += toward * 5 * lunge;
    pose.head.dy += 3 * crouch + 2 * lunge + 1.5 * hit;
  }
}
