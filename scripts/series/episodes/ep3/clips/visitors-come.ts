/** Shots 13 and 14: Coilemur leaps out of its door, and a very long tail comes
 *  after it. Visitors! Nobody ever stays. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { tailThrough } from "../../../engine/tail-moves";
import { TAILS } from "../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { DOOR_OPENS } from "../plan/moments";
import { coilBetween, steadily, wagging } from "../props/coil-moves";
import { COMES_AFTER, CURIOUS, withLongTail } from "../props/long-tail";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { VISITORS } from "../shots/visitors";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";

const { bell: TAPS_AT, crash: CRASH, opens, leaps, lands } = DOOR_OPENS,
  OPENS = [opens, opens + 0.2] as const,
  OUT = [leaps, lands] as const,
  /** One more, for joy. */
  AGAIN = [lands + 0.08, lands + 0.4] as const,
  /** Its tail is out of the door this much later. */
  TAIL_OUT = [leaps + 0.2, lands + 0.16] as const,
  /** Voltkit makes room for it. */
  AT_THE_BELL = 8.1,
  HOPS_BACK = [0.96, 1.36] as const;
/** How it wags with joy. */
const GLAD = { far: 26, pace: 2.1 } as const;

/** Out of the dark behind the door; the tail over it, last of all. */
function leapsOut(coilemur: Actor, t: number): Actor {
  const up = 0.24 * bump(t, ...OUT) + 0.13 * bump(t, ...AGAIN),
    landing = hop(t, lands - 0.03, lands + 0.16) + hop(t, opens, leaps + 0.05),
    out = ease(t, ...TAIL_OUT),
    tail = coilBetween(
      COMES_AFTER,
      CURIOUS,
      out * (1 + 0.1 * swings(t, TAIL_OUT[1] - 0.08, 15, 6)),
    );
  return {
    ...coilemur,
    at: { ...coilemur.at, y: mix(-2.1, coilemur.at.y, ease(t, ...OUT)), up },
    legs: up > 0.015 ? coilemur.legs : undefined,
    ...withLongTail(
      wagging(
        tail,
        (then) => ({ waves: GLAD.pace * then, far: GLAD.far * out }),
        t,
      ),
    ),
    act(s) {
      alive(s, t, 4, 0.8);
      tilts(s, 5 * Math.sin(t * 9));
      s.squash(1 + 0.05 * landing, 1 - 0.07 * landing);
    },
  };
}
const VISITORS_CALL: Clip = {
  shot: shotOf(VISITORS, 13),
  seconds: 2.26,
  moves(t, { who: [coilemur, voltkit, pyranda, mossloth] }) {
    const back = ease(t, ...HOPS_BACK),
      taps = bump(t, TAPS_AT - 0.16, TAPS_AT + 0.24),
      startled = bump(t, opens, opens + 0.5);
    return {
      state: {
        houseDoor: ease(t, ...OPENS) - 0.1 * bump(t, OPENS[1], OPENS[1] + 0.26),
      },
      who: [
        // (Right behind the door as it swings.)
        ...(t >= opens ? [leapsOut(coilemur, t)] : []),
        {
          ...voltkit,
          at: {
            ...voltkit.at,
            x: mix(AT_THE_BELL, voltkit.at.x, back),
            up: 0.13 * bump(t, ...HOPS_BACK),
          },
          arms: turning(
            both(SIDE.farHangs, SIDE.hangs),
            both(SIDE.farReaches, SIDE.points),
            Math.max(taps, 0.6 * ease(t, 1, 1.4)),
          ),
          // (It stretches as it hops back, and curls again, glad.)
          tail: tailThrough(
            [
              { at: 0, pose: TAILS.pleased },
              { at: HOPS_BACK[0], pose: TAILS.streams, over: 0.14 },
              { at: HOPS_BACK[1], pose: TAILS.pleased, over: 0.3, whips: 12 },
            ],
            t,
          ),
          act(s) {
            const landing = hop(t, HOPS_BACK[1] - 0.03, HOPS_BACK[1] + 0.16);
            alive(s, t, 3.2, 0.8);
            leansBack(s, -5 * taps + 5 * startled);
            s.squash(1 + 0.04 * landing, 1 - 0.06 * landing);
          },
        },
        {
          ...pyranda,
          // (Low after the crash, and its tip comes up to see who it is.)
          tail: {
            ...tailThrough(
              [
                { at: 0, pose: TAILS.low },
                { at: CRASH + 0.2, pose: TAILS.stiff, over: 0.1 },
                { at: opens + 0.5, pose: TAILS.rests, over: 0.4, whips: 6 },
              ],
              t,
            ),
            fire: 0.8 + 0.4 * bump(t, CRASH + 0.2, opens + 0.6),
          },
          act(s) {
            alive(s, t, 6, 0.8);
            bows(s, 4);
            // The crash behind the door, and then the door.
            s.move(0, -3 * bump(t, CRASH + 0.2, CRASH + 0.42) - 4 * startled);
            leansBack(s, 7 * startled);
            s.shut(blinks(t, [CRASH + 0.2, 1.5]));
          },
        },
        { ...mossloth, act: (s) => alive(s, t, 1.1, 1) },
      ],
    };
  },
};

const NOBODY_STAYS = lineIn(14, "ep3-06-coilemur"),
  wordAt = (seconds: number) => NOBODY_STAYS.at + seconds,
  /** Two hops with "Visitors!" */
  HOPS = [
    [wordAt(0.26), wordAt(0.58)],
    [wordAt(0.62), wordAt(0.92)],
  ] as const,
  NOBODY_AT = wordAt(1.08),
  /** One beat in which all of it is still; and it beams again. */
  STAYS = { from: wordAt(2.37), until: wordAt(3) } as const;
const BEAMS_FACES: readonly FaceMark[] = [
  { from: 0, mood: "happy" },
  { from: NOBODY_AT + 0.1, mood: "normal" },
  { from: STAYS.from, mood: "sad" },
  { from: STAYS.until, mood: "happy" },
];
/** 1 as long as it can't keep still, 0 in the one beat of "stays". */
const livelyAt = (t: number) =>
  1 -
  ease(t, STAYS.from - 0.12, STAYS.from) *
    (1 - ease(t, ...[STAYS.until, STAYS.until + 0.2]));
/** Its wag's own clock stops with it. */
function wagAt(t: number) {
  const { waves, far } = steadily({ far: 20, pace: 1.5 })(
    Math.min(t, STAYS.from) + Math.max(0, t - STAYS.until),
  );
  return { waves, far: far * (1 - 0.35 * ease(t, NOBODY_AT, STAYS.from)) };
}
const NOBODY_EVER_STAYS: Clip = {
  shot: shotOf(TOO_FRIENDLY, 14),
  seconds: 3.6,
  faces: { coilemur: BEAMS_FACES },
  moves(t, { who: [coilemur] }) {
    const { face, shut } = faceAt(t, BEAMS_FACES),
      up = HOPS.reduce(
        (sum, [a, b], i) => sum + (1 - 0.35 * i) * bump(t, a, b),
        0,
      ),
      bends = HOPS.reduce(
        (sum, [a, b]) =>
          sum + hop(t, a - 0.14, a + 0.05) + hop(t, b - 0.03, b + 0.13),
        0,
      ),
      // The arms come down with "nobody" and up again at the end.
      sad =
        ease(t, NOBODY_AT, NOBODY_AT + 0.3) *
        (1 - ease(t, STAYS.until, STAYS.until + 0.25)),
      lively = livelyAt(t);
    return {
      who: [
        {
          ...{ ...coilemur, says: undefined, mood: face.mood },
          at: { ...coilemur.at, up: 0.09 * up },
          mouth: saying(
            NOBODY_STAYS,
            t,
            t > STAYS.until ? ("open" as const) : ("shut" as const),
            face.mood,
          ),
          arms: turning(both(FRONT.up), both(FRONT.shows), sad),
          ...withLongTail(wagging(CURIOUS, wagAt, t)),
          act(s) {
            alive(s, t, 3, lively);
            // From foot to foot all the time.
            tilts(s, 4.5 * lively * Math.sin(t * 7.4) + 6 * sad);
            s.squash(1 + 0.045 * bends, 1 - 0.06 * bends);
            s.shut(Math.max(shut, blinks(t, [1.2])));
          },
        },
      ],
    };
  },
};

export const VISITORS_COME: readonly Clip[] = [
  VISITORS_CALL,
  NOBODY_EVER_STAYS,
];
