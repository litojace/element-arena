/**
 * A finished match, for as long as its results stay open: the champion's own
 * victory plays once, whole; then it stands still and only waves now and then (owner, 31 Dec 2026: "cho tướng làm hành động ăn
 * mừng xong rồi đứng yên vẫy tay thôi"). The results' stage asks for it, and a
 * fight without the wave (AnimationPose.settles). A loser needs none of it: its
 * beaten moment is still by itself (owner, same day: "thua nhìn được rồi mà đâu
 * cần vẫy tay chào").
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
import type { AnimationState, Settles } from "./controller";

/** The face of whoever stands there once it has celebrated: open eyes under
 *  soft brows, where the everyday ones of a Wombolder or a Halcyra are stern. */
export const AT_REST: StoryMood = "gentle";
/** How long its celebration lasts before it settles (s). Every victory has
 *  told its story by then: champion-moves.ts. */
const CELEBRATES_S = 2.3;
/** How far the waving arm goes up, and swings to each side of that (radians). */
const RAISED = 1.6;
const SWING = 0.35;
/** How many strokes to and fro, how long one takes, and how long it stands
 *  between two waves (s). */
const STROKES = 3;
const STROKE_S = 0.8;
const REST_S = 3.4;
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

/** When it stands still again (s after its victory began), after a victory
 *  scene that lasts `scene` s, if it has one. */
export const standsAt = (scene = 0) => Math.max(CELEBRATES_S, scene) + SETTLE_S;

/**
 * Where the ending is, `t` seconds after `state` began; undefined for all but a
 * victory. `scene`: how long the victory scene it plays lasts (s), which it
 * celebrates to the end. `then`: whether it waves after that, and `turn`, how
 * much later than the first of its team (s).
 */
export function endingAt(
  state: AnimationState,
  t: number,
  scene = 0,
  { then, turn = 0 }: Settles = { then: "waves" },
): Ending | undefined {
  if (state !== "victory") return undefined;
  const stands = standsAt(scene),
    left = 1 - ease(t, stands - SETTLE_S, stands);
  if (then === "stands")
    return { left, raised: 0, swung: 0, up: 0, mood: "happy" };
  const waved = UP_S + STROKES * STROKE_S + DOWN_S,
    since = t - stands - BREATH_S - turn,
    // It has the face it waves with on until the first wave is over.
    into = since < 0 ? 0 : since % (waved + REST_S),
    up = ease(into, 0, UP_S) * (1 - ease(into, waved - DOWN_S, waved)),
    // To and fro about the raised arm, starting and ending in the middle.
    done = Math.min(1, Math.max(0, (into - UP_S) / (STROKES * STROKE_S)));
  return {
    left,
    up,
    raised: RAISED * up,
    swung: SWING * Math.sin(done * STROKES * 2 * Math.PI) * up,
    mood: into < waved ? "happy" : AT_REST,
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
