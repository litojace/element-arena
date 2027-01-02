/**
 * How a fighter moves while it emotes in the Plaza: a pose sequence for each
 * emote, played on the fighter's own rig parts (plaza-rig.ts), the way the
 * Shop's Entrance and Victory moves play on the battle rig (owner, 2 Dec
 * 2026: "real arm, leg and body movement, not just stretching the body").
 *
 * Data, not code: each move is a list of keyframes, and one player
 * (`emotePose`) eases between them. A new emote is a new row here.
 *
 * Every move keeps the battle moves' rules (animation/champion-moves.ts):
 * - It starts and ends standing where the fighter stands (it eases in and
 *   out), and the bubble over the head plays as before.
 * - The head stays on its neck (it may sink, never lift) and barely tilts;
 *   a squash is the body's alone and the head keeps its shape.
 * - No spins: the whole fighter only leans (MAX_TURN), and is never
 *   narrowed below MIN_WIDTH.
 * - A paw that holds a prop (UPRIGHT_PROP_ARM) stays in its prop's range,
 *   so the big gestures are the free paw's (armL, the paw nearer the way
 *   the art faces).
 * - Reduce motion: the same gesture, smaller and slower, with no hops.
 *
 * Units are the rig's: rotations in radians (+ turns clockwise on the
 * unmirrored front art; armL up is +, armR up is −; a leg's + swings the
 * left foot out, − the right), offsets in rig units (half an art unit), up
 * negative. The art faces left before the Plaza mirrors it, so "forward"
 * (toward whoever you hug) is −x and a forward lean is a negative tilt.
 */
import type { Mood } from "../creature-design";
import { MAX_TURN, MIN_WIDTH } from "../animation/champion-moves";
import type { RaisedArms } from "../champion-redesign/rig-limbs";

/** The joints a move turns. */
export const EMOTE_JOINTS = [
  "armL",
  "armR",
  "legL",
  "legR",
  "head",
  "body",
  "tail",
  "wings",
] as const;
export type EmoteJoint = (typeof EMOTE_JOINTS)[number];

/** One moment of a move: anything left out is at rest (0). */
export interface EmoteKey {
  /** Seconds into the move (into the loop, for a looping move). */
  t: number;
  /** The whole fighter: a shift (rig units, up negative) and a lean. */
  x?: number;
  y?: number;
  tilt?: number;
  /** Squash about the feet: + wider and shorter, − taller and narrower. */
  sq?: number;
  /** A foot off the ground (rig units up). */
  liftL?: number;
  liftR?: number;
  /** A leg put forward or back, hip and all (rig units along the art's x). */
  stepL?: number;
  stepR?: number;
  /** The head sinks onto the shoulders (rig units, never up). */
  sink?: number;
  /** Wings spread (+) or fold (−): their width, times 1 + flap. */
  flap?: number;
  armL?: number;
  armR?: number;
  legL?: number;
  legR?: number;
  head?: number;
  body?: number;
  tail?: number;
  wings?: number;
}
type Channel = Exclude<keyof EmoteKey, "t">;
const CHANNELS: Channel[] = [
  "x",
  "y",
  "tilt",
  "sq",
  "liftL",
  "liftR",
  "stepL",
  "stepR",
  "sink",
  "flap",
  ...EMOTE_JOINTS,
];

export interface EmoteMove {
  /** Seconds per loop; the keys run from 0 to here and back to the first. */
  loop: number;
  /** The face while it plays (an expression the rig has baked). */
  mood: Mood;
  keys: EmoteKey[];
  /** Pair emotes: step toward the partner until the two are this far
   *  apart, centre to centre (Plaza px), at most PAIR_STEP each. */
  meet?: number;
  /** The two free paws touch at this moment (seconds): the pair comes as near
   *  as their own arms need (plaza-clap.ts), `meet` where a paw is full. */
  clapAt?: number;
}

/** The moods the Plaza bakes eyes for (plaza-rig.ts). */
export const EMOTE_MOODS: readonly Mood[] = ["normal", "happy", "focus"];
/** The furthest one partner steps toward the other (Plaza px). */
export const PAIR_STEP = 34;

/** Keys for a back-and-forth: `a` at the start and end, `b` halfway. */
const swing = (loop: number, a: Omit<EmoteKey, "t">, b: Omit<EmoteKey, "t">) =>
  [
    { t: 0, ...a },
    { t: loop / 2, ...b },
  ] as EmoteKey[];

/**
 * The moves, by the emote shown (PLAZA_EMOTES) and by pair emote id
 * (PLAZA_PAIR_EMOTES). An emote without a row keeps the old bob.
 */
export const EMOTE_MOVES: Record<string, EmoteMove> = {
  // Wave: the free paw high, waving from the wrist; a friendly head tilt
  // and a little weight shift.
  "👋": {
    loop: 0.5,
    mood: "happy",
    keys: swing(
      0.5,
      { armL: 2.25, armR: -0.15, head: 0.08, tilt: 0.05, body: 0.03 },
      { armL: 2.85, armR: -0.05, head: 0.1, tilt: 0.07, body: 0.05 },
    ),
  },
  // Heart: both paws up over the head, together, swaying side to side.
  "❤️": {
    loop: 1.1,
    mood: "happy",
    keys: [
      { t: 0, armL: 2.5, armR: -2.5, tilt: -0.08, head: -0.08, y: -1 },
      { t: 0.275, armL: 2.6, armR: -2.6, y: -3, sq: -0.03, flap: 0.12 },
      { t: 0.55, armL: 2.5, armR: -2.5, tilt: 0.08, head: 0.08, y: -1 },
      { t: 0.825, armL: 2.6, armR: -2.6, y: -3, sq: -0.03, flap: 0.12 },
    ],
  },
  // Laugh: thrown back, paws on the belly, shaking, feet drumming.
  "😂": {
    loop: 0.3,
    mood: "happy",
    keys: [
      {
        t: 0,
        tilt: 0.16,
        armL: -0.45,
        armR: 0.45,
        y: 0,
        sq: 0.04,
        head: 0.12,
        liftL: 2,
        legL: 0.15,
      },
      {
        t: 0.15,
        tilt: 0.2,
        armL: -0.3,
        armR: 0.3,
        y: -2.5,
        sq: -0.02,
        head: 0.06,
        liftR: 2,
        legR: -0.15,
      },
    ],
  },
  // GG: a fist pump with the free paw and a stomp on each pump.
  GG: {
    loop: 0.7,
    mood: "focus",
    keys: [
      {
        t: 0,
        armL: 1.1,
        armR: 0.2,
        sq: 0.08,
        legL: 0.25,
        liftL: 3,
        tilt: -0.04,
      },
      { t: 0.18, armL: 2.9, armR: -0.25, y: -3, sq: -0.05, tilt: 0.04 },
      { t: 0.35, armL: 2.7, armR: -0.2, y: -2, legR: -0.25, liftR: 3 },
      { t: 0.52, armL: 1.2, armR: 0.2, sq: 0.08, tilt: -0.04 },
    ],
  },
  // Fired up: crouch, then jump with both paws punching the sky.
  "🔥": {
    loop: 0.8,
    mood: "focus",
    keys: [
      {
        t: 0,
        sq: 0.14,
        armL: 0.7,
        armR: -0.7,
        sink: 2,
        legL: 0.12,
        legR: -0.12,
      },
      {
        t: 0.22,
        y: -18,
        sq: -0.1,
        armL: 2.9,
        armR: -2.9,
        legL: -0.3,
        legR: 0.3,
        liftL: 3,
        liftR: 3,
        tail: 0.3,
        flap: 0.22,
      },
      {
        t: 0.44,
        y: -14,
        sq: -0.04,
        armL: 2.6,
        armR: -2.6,
        legL: -0.2,
        legR: 0.2,
        liftL: 2,
        liftR: 2,
        tail: -0.2,
        flap: -0.08,
      },
      { t: 0.62, sq: 0.12, armL: 1.0, armR: -1.0, sink: 1.5 },
    ],
  },
  // Clap: both paws swing in to meet in front of the chest, a bounce on
  // each clap.
  "👏": {
    loop: 0.34,
    mood: "happy",
    keys: [
      { t: 0, armL: 1.25, armR: -1.25, y: 0, head: 0.04, flap: 0.1 },
      {
        t: 0.17,
        armL: -0.55,
        armR: 0.55,
        y: -2,
        sq: 0.04,
        head: -0.04,
        flap: -0.06,
      },
    ],
  },
  // Dance: side steps, hips swaying, paws swinging up in turn.
  "💃": {
    loop: 0.9,
    mood: "happy",
    keys: [
      {
        t: 0,
        x: -4,
        tilt: -0.14,
        armL: 2.4,
        armR: -0.4,
        legL: 0.35,
        liftL: 4,
        body: -0.06,
        head: -0.1,
        tail: 0.35,
      },
      { t: 0.225, y: -4, sq: 0.06, armL: 1.4, armR: -1.4, flap: 0.12 },
      {
        t: 0.45,
        x: 4,
        tilt: 0.14,
        armL: 0.4,
        armR: -2.4,
        legR: -0.35,
        liftR: 4,
        body: 0.06,
        head: 0.1,
        tail: -0.35,
      },
      { t: 0.675, y: -4, sq: 0.06, armL: 1.4, armR: -1.4, flap: 0.12 },
    ],
  },
  // Cool: a lean back, one paw on the hip, the other up by the shades,
  // nodding to a beat.
  "😎": {
    loop: 1,
    mood: "focus",
    keys: swing(
      1,
      { tilt: 0.12, armL: -0.5, armR: -1.9, head: 0.1, legL: 0.12, sink: 0 },
      {
        tilt: 0.09,
        armL: -0.45,
        armR: -1.75,
        head: 0.03,
        legL: 0.12,
        sink: 1.5,
      },
    ),
  },

  /* ---------- pair emotes (PLAZA_PAIR.playSeconds, 2 s) ---------- */
  // High five: step in, wind the free paw back, slap at arm's length with a
  // hop (raised higher, a 2.0 paw is beside its own head), then a happy bounce.
  highfive: {
    loop: 0,
    mood: "happy",
    meet: 54,
    clapAt: 0.6,
    keys: [
      { t: 0, armL: 0.6, tilt: 0.06 },
      { t: 0.35, armL: 1.2, armR: -0.3, tilt: 0.06, sq: 0.08, sink: 1 },
      {
        t: 0.6,
        armL: 1.7,
        armR: 0.3,
        tilt: 0.12,
        y: -12,
        sq: -0.06,
        liftL: 3,
        legL: 0.3,
        flap: 0.18,
      },
      { t: 0.85, armL: 1.6, armR: 0.1, tilt: 0.06, y: -4 },
      { t: 1.1, armL: 1.4, armR: -0.8, sq: 0.05, liftR: 3, legR: -0.25 },
      { t: 1.35, armL: 2.2, armR: -1.6, y: -6, sq: -0.04 },
      { t: 1.7, armL: 0.6, armR: -0.3 },
    ],
  },
  // Hug: step in, lean toward the other, paws reaching round them, a
  // gentle side-to-side squeeze with the eyes closed.
  hug: {
    loop: 0,
    mood: "happy",
    meet: 44,
    keys: [
      { t: 0, armL: 0.5, armR: -0.4 },
      {
        t: 0.35,
        armL: 1.5,
        armR: -1.3,
        tilt: -0.18,
        x: -2,
        liftR: 2,
        legR: -0.2,
      },
      {
        t: 0.7,
        armL: 1.2,
        armR: -1.0,
        tilt: -0.24,
        x: -3,
        sq: 0.04,
        sink: 1.5,
      },
      {
        t: 1.0,
        armL: 1.25,
        armR: -1.05,
        tilt: -0.16,
        x: -3,
        sq: 0.02,
        sink: 1,
      },
      {
        t: 1.3,
        armL: 1.2,
        armR: -1.0,
        tilt: -0.24,
        x: -3,
        sq: 0.04,
        sink: 1.5,
      },
      { t: 1.65, armL: 0.9, armR: -0.7, tilt: -0.1, liftL: 2, legL: 0.15 },
    ],
  },
  // Dance together: the dance, mirrored by each partner's facing so the
  // two step toward and away from each other.
  dance: {
    loop: 0.9,
    mood: "happy",
    meet: 70,
    keys: [
      {
        t: 0,
        x: -4,
        tilt: -0.14,
        armL: 2.4,
        armR: -0.4,
        legL: 0.35,
        liftL: 4,
        body: -0.06,
        head: -0.1,
        tail: 0.35,
      },
      { t: 0.225, y: -4, sq: 0.06, armL: 1.4, armR: -1.4, flap: 0.12 },
      {
        t: 0.45,
        x: 4,
        tilt: 0.14,
        armL: 0.4,
        armR: -2.4,
        legR: -0.35,
        liftR: 4,
        body: 0.06,
        head: 0.1,
        tail: -0.35,
      },
      { t: 0.675, y: -4, sq: 0.06, armL: 1.4, armR: -1.4, flap: 0.12 },
    ],
  },
};

/** A pose: every channel, plus the squash as x and y scales. */
export type EmotePose = Record<Channel, number> & {
  sx: number;
  sy: number;
  mood: Mood;
  /** How far its tail's joint comes up with it, and to the right, to lie on
   *  the ground (rig units; plaza-stand.ts). */
  tailUp?: number;
  tailAside?: number;
  /** How far its tail's tip leans over from its root (radians;
   *  plaza-tail.ts). */
  tailLean?: number;
  /** Which arms show their raised drawing, kept between frames (plaza-arms.ts). */
  raised?: RaisedArms;
  /** The paws of somebody who fishes (plaza-paw.ts). */
  angler?: AnglerPose;
};
/** Which arm holds the fishing rod and how far it lifts (radians; null: no
 *  rod), and how far in the other has come for a caught fish, 0 to 1 (null: no
 *  fish). */
export interface AnglerPose {
  rod: "armL" | "armR";
  lift: number | null;
  fish: number | null;
}

/** Under Reduce motion: this much of each gesture, at this speed, no hops. */
export const CALM_SIZE = 0.4;
export const CALM_SPEED = 0.55;
/** Seconds a move takes to ease in, and out before its end. */
export const EASE_IN = 0.25;
export const EASE_OUT = 0.3;

const smooth = (k: number) => k * k * (3 - 2 * k);
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** A pose at rest (what the sprite shows). */
export function restPose(): EmotePose {
  const p = { sx: 1, sy: 1, mood: "normal" } as EmotePose;
  for (const c of CHANNELS) p[c] = 0;
  return p;
}

/**
 * The pose `age` seconds into `move`, with `left` seconds still to play.
 * `prop`: the prop paw's range (UPRIGHT_PROP_ARM front ± swing), if any.
 */
export function emotePose(
  move: EmoteMove,
  age: number,
  left: number,
  calm = false,
  prop?: { front: number; swing: number },
  out: EmotePose = restPose(),
): EmotePose {
  const keys = move.keys;
  const t = age * (calm ? CALM_SPEED : 1);
  // The two keys either side of `t` and how far between them.
  let a = keys[0],
    b = keys[0],
    k = 0;
  if (move.loop > 0) {
    const u = ((t % move.loop) + move.loop) % move.loop;
    let i = keys.length - 1;
    while (i > 0 && keys[i].t > u) i--;
    a = keys[i];
    b = keys[(i + 1) % keys.length];
    const end = i + 1 < keys.length ? b.t : move.loop;
    k = end > a.t ? (u - a.t) / (end - a.t) : 0;
  } else if (t >= keys[keys.length - 1].t) {
    a = b = keys[keys.length - 1];
  } else {
    let i = 0;
    while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
    a = keys[i];
    b = keys[i + 1] ?? a;
    k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  }
  k = smooth(clamp(k, 0, 1));
  // In and out: no snap at the start, none back to rest at the end.
  const w =
    smooth(clamp(Math.min(age / EASE_IN, left / EASE_OUT), 0, 1)) *
    (calm ? CALM_SIZE : 1);
  for (const c of CHANNELS) {
    const va = a[c] ?? 0,
      vb = b[c] ?? 0;
    out[c] = (va + (vb - va) * k) * w;
  }
  if (calm) out.y = out.sq = out.liftL = out.liftR = out.x = 0;
  // The rules every move keeps (see the top of this file).
  out.tilt = clamp(out.tilt, -MAX_TURN, MAX_TURN);
  out.head = clamp(out.head, -0.16, 0.16);
  out.sink = Math.max(0, out.sink);
  out.liftL = Math.max(0, out.liftL);
  out.liftR = Math.max(0, out.liftR);
  out.flap = clamp(out.flap, -0.25, 0.3);
  out.sx = Math.max(MIN_WIDTH, 1 + out.sq * 0.8);
  out.sy = 1 - out.sq;
  if (prop)
    out.armR = clamp(
      out.armR,
      prop.front - prop.swing,
      prop.front + prop.swing,
    );
  out.mood = w > 0.2 ? move.mood : "normal";
  return out;
}

/** The move for an emote shown (a PLAZA_EMOTES glyph) or a pair emote id. */
export function emoteMoveFor(key: string | null | undefined) {
  return key ? EMOTE_MOVES[key] : undefined;
}
