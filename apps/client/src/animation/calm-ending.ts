/**
 * A finished match, for as long as its results stay open: the champion's own
 * victory (or its beaten moment) plays once, whole; then it stands still and
 * only waves now and then (owner, 31 Dec 2026: "cho tướng làm hành động ăn
 * mừng xong rồi đứng yên vẫy tay thôi"). Only the results' stage asks for it
 * (AnimationPose.settles).
 *
 * Nothing here moves the body or the feet: the breathing, the blink and the
 * tail are the rig's own idle.
 */
import type { AnyMood } from "../creature-design";
import {
  ease,
  type Move,
  type MovePart,
  type MoveStage,
} from "./champion-moves";
import type { StoryMood } from "../art/story-faces";
import type { AnimationPose, AnimationState } from "./controller";

/** How a match can leave a champion, and how it waves after that. */
interface Goodbye {
  /** How long its moment plays before it settles (s). */
  acts: number;
  /** How much of that moment's pose it keeps for good. */
  keeps: number;
  /** How far the arm goes up, and swings to each side of that (radians). */
  raised: number;
  swing: number;
  /** How many strokes to and fro, and how long one takes (s). */
  strokes: number;
  stroke: number;
  /** How long it stands between two waves (s). */
  rest: number;
  /** Its face as it waves, and in between. */
  waving: AnyMood;
  resting: AnyMood;
}
/** The face of whoever stands there once the moment is over: open eyes under
 *  soft brows, where the everyday ones of a Wombolder or a Halcyra are stern
 *  after a win, and cross after a loss. */
export const AT_REST: StoryMood = "gentle";
const GOODBYES: Partial<Record<AnimationState, Goodbye>> = {
  // (Every victory has told its story by then: champion-moves.ts.)
  victory: {
    acts: 2.3,
    keeps: 0,
    raised: 1.6,
    swing: 0.35,
    strokes: 3,
    stroke: 0.8,
    rest: 3.4,
    waving: "happy",
    resting: AT_REST,
  },
  // Smaller, slower and seldomer, and its head still a little low.
  beaten: {
    acts: 2.2,
    keeps: 0.3,
    raised: 1.2,
    swing: 0.2,
    strokes: 2,
    stroke: 0.95,
    rest: 4.4,
    waving: AT_REST,
    resting: AT_REST,
  },
};
/** From its last pose back to standing, and a breath before it waves (s). */
export const SETTLE_S = 0.8;
export const BREATH_S = 0.6;
/** The arm going up, and coming down again (s). */
const UP_S = 0.45;
const DOWN_S = 0.55;

/** One moment of a calm ending. */
export interface Ending {
  /** How much of its own move is still in its pose: 1 while it plays. */
  left: number;
  /** How far a waving arm is raised, and how far it is swung from there
   *  (radians). */
  raised: number;
  swung: number;
  /** How much of the wave is on: 0 at rest, 1 with the arm all the way up. */
  up: number;
  mood: AnyMood;
}

/** When it stands still again (s after `state` began), its moment over. */
export function standsAt(state: AnimationState, scene = 0): number {
  const acts = GOODBYES[state]?.acts ?? 0;
  return Math.max(acts, state === "victory" ? scene : 0) + SETTLE_S;
}

/**
 * Where the ending is, `t` seconds after `state` began; undefined for a state
 * no match ends in. `scene`: how long the victory scene it plays lasts (s),
 * which it celebrates to the end. `then`: whether it waves after that.
 */
export function endingAt(
  state: AnimationState,
  t: number,
  scene = 0,
  then: AnimationPose["settles"] = "waves",
): Ending | undefined {
  const g = GOODBYES[state];
  if (!g) return undefined;
  const stands = standsAt(state, scene),
    left = 1 - (1 - g.keeps) * ease(t, stands - SETTLE_S, stands),
    own: AnyMood = state === "victory" ? "happy" : "beaten";
  if (then === "stands") return { left, raised: 0, swung: 0, up: 0, mood: own };
  const waved = UP_S + g.strokes * g.stroke + DOWN_S,
    since = t - stands - BREATH_S,
    // It has the face it waves with on until the first wave is over.
    into = since < 0 ? 0 : since % (waved + g.rest),
    up = ease(into, 0, UP_S) * (1 - ease(into, waved - DOWN_S, waved)),
    // To and fro about the raised arm, starting and ending in the middle.
    turn = Math.min(1, Math.max(0, (into - UP_S) / (g.strokes * g.stroke)));
  return {
    left,
    up,
    raised: g.raised * up,
    swung: g.swing * Math.sin(turn * g.strokes * 2 * Math.PI) * up,
    mood: t < stands ? own : into < waved ? g.waving : g.resting,
  };
}

type Kept = Pick<MovePart, "x" | "y" | "rotation" | "scaleX" | "scaleY">;
const between = (a: number, b: number, k: number) => a + (b - a) * k;

/** `move` with only `k` of what it does to the pose: 1 is all of it. */
export function shareOf(move: Move, k: number): Move {
  if (k >= 1) return move;
  return (s) => {
    const parts = Object.values(s.p),
      stood: Kept[] = parts.map(({ x, y, rotation, scaleX, scaleY }) => ({
        x,
        y,
        rotation,
        scaleX,
        scaleY,
      }));
    let awake = false,
      shut = 0;
    move({
      ...s,
      move: (dx, dy) => s.move(dx * k, dy * k),
      squash: (x, y) => s.squash(between(1, x, k), between(1, y, k)),
      spin: (angle) => s.spin(angle * k),
      fade: (alpha) => s.fade(between(1, alpha, k)),
      mood: (mood) => {
        awake = mood !== "happy";
        s.mood(mood);
      },
      shut: (amount) => void (shut = Math.max(shut, amount)),
    });
    // Open eyes close on the way to the smile it stands with, whose eyes are
    // closed: they never jump.
    if (awake) s.shut(Math.max(shut, 1 - k));
    parts.forEach((part, i) => {
      const at = stood[i];
      part.x = between(at.x, part.x, k);
      part.y = between(at.y, part.y, k);
      part.rotation = between(at.rotation, part.rotation, k);
      part.setScale(
        between(at.scaleX, part.scaleX, k),
        between(at.scaleY, part.scaleY, k),
      );
    });
  };
}

/** What a champion waves with. */
export interface Waver {
  part: "armL" | "armR" | "wings";
  /** A fin or a tentacle, out to the side at rest: it beats where it is. */
  beats?: boolean;
}
/** Of the arm's swing, how far a fin or a tentacle beats. */
const BEAT = 1.4;
/** How far a pair of wings opens in a wave, and how far they beat; and how far
 *  the head tilts with them (radians). */
const WINGS_OPEN = 0.14;
const WINGS_BEAT = 0.25;
const TILT = 0.09;

/** Its own move (if it has one) as far as `ending` keeps it, and the wave. */
export const calmEnding =
  (
    own: Move | undefined,
    { left, raised, swung, up }: Ending,
    { part, beats }: Waver,
  ): Move =>
  (s: MoveStage) => {
    if (own && left > 0) shareOf(own, left)(s);
    const limb = s.p[part];
    if (part === "wings") {
      limb.scaleX *= 1 + WINGS_OPEN * up + WINGS_BEAT * swung;
      s.p.head.rotation += TILT * up;
      return;
    }
    const out = part === "armL" ? 1 : -1,
      turn = beats ? BEAT * swung : raised + swung;
    limb.rotation = between(limb.rotation, out * turn, up);
  };
