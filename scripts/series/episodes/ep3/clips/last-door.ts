/** Shots 9 to 11 and 13: the last door, the elevator, and who lives there. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import type { TailPose } from "../../../engine/tail-chain";
import { swung, tailThrough } from "../../../engine/tail-moves";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, earsBack, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { MOSSLOTH_STEPS } from "../plan/moments";
import { KEYHOLE } from "../shots/keyhole";
import { VISITORS } from "../shots/visitors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { onTiptoe } from "./tiptoe";

const LAST_DOOR = lineIn(9, "ep3-03-voltkit"),
  /** It leans in at "And...", and comes back glad at "not". */
  PEEKS = [LAST_DOOR.at + 1.3, LAST_DOOR.at + 1.7] as const,
  NOT_AN_OVEN = LAST_DOOR.at + 2.68,
  /** Up on its toes as it peeks; its heels come down with "not". */
  HEELS_DOWN = [NOT_AN_OVEN - 0.02, NOT_AN_OVEN + 0.12] as const;
/** Its far mitt on the iron door, beside the keyhole. */
const ON_THE_DOOR = { upper: 72, fore: 98 } as const;
/** Small circles with the orb, out behind it for balance. */
const circling = (t: number) => 9 * Math.sin(t * 5.2);
/** Close by its own feet, only the tip up. */
const BY_ITS_FEET: TailPose = { bends: [-32, -26, -12, 14, 62] };
const AT_THE_KEYHOLE: Clip = {
  shot: KEYHOLE,
  seconds: 4.1,
  moves(t, { who: [voltkit, pyranda] }) {
    const glad = ease(t, NOT_AN_OVEN, NOT_AN_OVEN + 0.3),
      peeks = ease(t, ...PEEKS) * (1 - glad),
      high = ease(t, ...PEEKS) * (1 - ease(t, ...HEELS_DOWN)),
      lands = bump(t, HEELS_DOWN[1] - 0.03, HEELS_DOWN[1] + 0.22),
      toes = onTiptoe("left", high);
    return {
      who: [
        {
          ...{ ...voltkit, says: undefined },
          at: { ...voltkit.at, x: voltkit.at.x + 0.07 - 0.12 * peeks },
          mouth: saying(LAST_DOOR, t, "open" as const, "happy"),
          legs: high > 0.01 ? toes.legs : undefined,
          tail: swung(
            tailThrough(
              [
                { at: 0, pose: TAILS.pleased },
                { at: PEEKS[0] - 0.1, pose: TAILS.counters, over: 0.45 },
                { at: HEELS_DOWN[1], pose: TAILS.rests, over: 0.4, whips: 9 },
              ],
              t,
            ),
            circling(t) * (1 - 0.5 * glad),
          ),
          arms: turning(
            both(SIDE.farHangs, SIDE.hangs),
            turning(
              both(ON_THE_DOOR, SIDE.hangs),
              both(SIDE.farReaches, SIDE.reaches),
              glad,
            ),
            Math.max(peeks, 0.8 * glad),
          ),
          act(s) {
            alive(s, t, 3.2, 0.7);
            leansBack(s, -8 * peeks + 2 * glad);
            bows(s, -3 * peeks - 3 * glad);
            s.move(0, -toes.rise);
            s.squash(1 + 0.03 * lands, 1 - 0.04 * lands);
          },
        },
        {
          ...pyranda,
          tail: {
            ...swaying(BY_ITS_FEET, t, 5),
            fire: 0.6 + 0.08 * Math.sin(t * 9) + 0.05 * Math.sin(t * 14.3),
          },
          act: (s) => alive(s, t, 4, 0.8),
        },
      ],
    };
  },
};

const DING_AT = 0.12,
  /** The ears are up before the feet are. */
  EARS_FIRST = 0.1,
  JUMP = { long: 0.42, high: 0.17 } as const,
  /** How far Mossloth's one step brings it. */
  STEP = 0.16,
  /** Then Pyranda's knees give, for good. */
  KNEES_GIVE = [1.3, 1.62] as const;
/** Like a brush; then it comes down. */
const BRUSH: TailPose = { bends: [14, 40, 64, 84, 98] };
const DING: Clip = {
  shot: shotOf(VISITORS, 10),
  seconds: 2.1,
  moves(t, { who: [mossloth, ...others] }) {
    const { first, second } = MOSSLOTH_STEPS,
      comes = STEP * 0.5 * (ease(t, ...first) + ease(t, ...second)),
      lifts = bump(t, ...first),
      drags = bump(t, ...second);
    return {
      state: { cabDoors: ease(t, 0.2, 0.75) },
      who: [
        {
          ...mossloth,
          at: {
            ...mossloth.at,
            x: mossloth.at.x + comes,
          },
          act(s) {
            alive(s, t, 1.1, 0.8);
            // Its weight goes to the foot that stays.
            s.p.legR.y -= 2.4 * lifts;
            s.p.legL.y -= 2 * drags;
            tilts(s, 3.5 * lifts - 3.5 * drags);
            leansBack(s, 2.2 * lifts - 2.2 * drags);
            s.shut(blinks(t, [0.72], 0.4));
          },
        },
        ...others.map((it, i): Actor => {
          const hears = DING_AT + 0.03 * i,
            from = hears + EARS_FIRST,
            landed = from + JUMP.long,
            up = JUMP.high * bump(t, from, landed),
            shock = ease(t, from, from + 0.1) * (1 - 0.7 * ease(t, 0.9, 1.4)),
            ears = ease(t, hears, hears + 0.08) * (1 - ease(t, 0.75, 1.15)),
            lands = bump(t, landed, landed + 0.18),
            gives = it.id === "pyranda" ? ease(t, ...KNEES_GIVE) : 0;
          return {
            ...it,
            at: { ...it.at, up },
            legs: up > 0.015 ? hangingLegs(1, 3 + i) : undefined,
            arms: turning(both(FRONT.hangs), both(FRONT.startled), shock),
            tail: {
              ...tailThrough(
                [
                  { at: 0, pose: TAILS.rests },
                  { at: hears + 0.04, pose: BRUSH, over: 0.14, whips: 12 },
                  { at: 0.9 + 0.1 * i, pose: TAILS.rests, over: 0.6 },
                ],
                t,
              ),
              fire: 1 + 0.5 * bump(t, hears, 0.9) - 0.4 * ease(t, 0.9, 1.5),
            },
            act(s) {
              alive(s, t, 3, 0.7);
              s.p.ears.scaleY *= 1 + 0.14 * ears;
              s.p.head.y += 4 * gives;
              // Down a little before it goes up.
              const winds = bump(t, hears, from + 0.05);
              s.squash(
                1 + 0.05 * lands + 0.03 * winds + 0.06 * gives,
                1 - 0.07 * lands - 0.04 * winds - 0.1 * gives,
              );
            },
          };
        }),
      ],
    };
  },
};

const AN_ELEVATOR = lineIn(11, "ep3-04-pyranda"),
  said = (at: number) => AN_ELEVATOR.at + at,
  /** "There", "was", "an": from its seat a little higher with each. */
  WORDS_AT = [said(0), said(0.2), said(0.42)] as const,
  /** "...ELEVATOR", and its two hard beats: up on its feet. */
  ELEVATOR_AT = said(0.76),
  STANDS = [ELEVATOR_AT - 0.14, ELEVATOR_AT + 0.1] as const,
  /** Said: down again, all at once. */
  FALLS = [said(1.5), said(1.72)] as const,
  /** How its light goes up with its flame. */
  OUTRAGE = { fire: 2, glows: 1.7 } as const;
const FLAT: TailPose = { bends: [-28, -16, -8, -2, 18] };
/** Its orb drawn in under itself: better not say anything. */
const TUCKED_IN: TailPose = { bends: [-34, -40, 20, 120, 170] };
const THERE_WAS_ONE: Clip = {
  shot: shotOf(VISITORS, 11),
  seconds: 2.2,
  moves(t, { who: [voltkit, pyranda] }) {
    const stands = ease(t, ...STANDS),
      falls = ease(t, ...FALLS),
      up = stands * (1 - falls),
      rises = WORDS_AT.reduce((sum, at) => sum + ease(t, at, at + 0.14), 0),
      flung = ease(t, ELEVATOR_AT - 0.12, ELEVATOR_AT + 0.1) * (1 - falls),
      beats =
        bump(t, ELEVATOR_AT - 0.05, ELEVATOR_AT + 0.25) +
        0.7 * bump(t, ELEVATOR_AT + 0.33, ELEVATOR_AT + 0.6),
      plumps = bump(t, FALLS[1] - 0.04, FALLS[1] + 0.2);
    return {
      who: [
        {
          ...voltkit,
          tail: tailThrough(
            [
              { at: 0, pose: TAILS.rests },
              { at: ELEVATOR_AT + 0.05, pose: TUCKED_IN, over: 0.5 },
            ],
            t,
          ),
          act(s) {
            alive(s, t, 3.2, 0.7);
            // It leans out of the way of that.
            leansBack(s, 4 * flung);
            earsBack(s, 0.16 * flung);
            s.shut(blinks(t, [0.7, 1.75]));
          },
        },
        {
          ...{ ...pyranda, says: undefined },
          sits: 1 - up,
          mouth: saying(AN_ELEVATOR, t, "small" as const, "hurt"),
          arms: turning(
            turning(both(FRONT.lap), both(FRONT.shows), rises / 3),
            both(FRONT.startled),
            flung,
          ),
          tail: {
            ...tailThrough(
              [
                { at: 0, pose: FLAT },
                // One beat on the floor with its first word.
                { at: WORDS_AT[0] - 0.1, pose: TAILS.rests, over: 0.1 },
                { at: WORDS_AT[0] + 0.02, pose: FLAT, over: 0.07 },
                { at: STANDS[0], pose: TAILS.stiff, over: 0.16, whips: 10 },
                { at: FALLS[0], pose: FLAT, over: 0.34 },
              ],
              t,
            ),
            fire: mix(0.7, OUTRAGE.fire, up),
          },
          glows: mix(1, OUTRAGE.glows, up),
          act(s) {
            alive(s, t, 7, 0.8);
            // Folded over its lap at first, and up with each word.
            s.p.head.y += 3.4 * (1 - rises / 3) + 2.4 * falls;
            tilts(s, -5 * up + 3 * beats + 2.5 * swings(t, ELEVATOR_AT, 13, 4));
            s.move(0, -3 * beats * up);
            s.squash(
              1 - 0.03 * beats + 0.05 * plumps,
              1 + 0.045 * beats - 0.06 * plumps,
            );
          },
        },
      ],
    };
  },
};

const TAPS_AT = 0.2,
  OPENS = [0.82, 1.02] as const,
  OUT = [0.92, 1.36] as const,
  /** Voltkit makes room for it. */
  AT_THE_BELL = 8.1,
  HOPS_BACK = [0.98, 1.4] as const;
/** Out of the door in one leap, and one more for joy. */
const leapsOut = (coilemur: Actor, t: number): Actor => {
  const up =
    0.24 * bump(t, ...OUT) + 0.13 * bump(t, OUT[1] + 0.08, OUT[1] + 0.42);
  return {
    ...coilemur,
    at: { ...coilemur.at, y: mix(-2.1, coilemur.at.y, ease(t, ...OUT)), up },
    legs: up > 0.015 ? coilemur.legs : undefined,
    act(s) {
      alive(s, t, 4, 0.8);
      tilts(s, 5 * Math.sin(t * 9));
    },
  };
};
const VISITORS_CALL: Clip = {
  shot: shotOf(VISITORS, 13),
  seconds: 2,
  moves(t, { who: [coilemur, voltkit, pyranda, mossloth] }) {
    const back = ease(t, ...HOPS_BACK),
      taps = bump(t, TAPS_AT - 0.16, TAPS_AT + 0.24),
      startled = bump(t, OPENS[0], OPENS[0] + 0.5);
    return {
      state: {
        houseDoor: ease(t, ...OPENS) - 0.1 * bump(t, OPENS[1], OPENS[1] + 0.26),
      },
      who: [
        ...(t > OPENS[0] + 0.05 ? [leapsOut(coilemur, t)] : []),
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
          act(s) {
            alive(s, t, 3.2, 0.8);
            leansBack(s, -5 * taps + 5 * startled);
          },
        },
        {
          ...pyranda,
          act(s) {
            alive(s, t, 6, 0.8);
            bows(s, 4);
            // The crash behind the door, and then the door.
            s.move(0, -3 * bump(t, 0.5, 0.72) - 4 * startled);
            leansBack(s, 7 * startled);
            s.shut(blinks(t, [0.5]));
          },
        },
        {
          ...mossloth,
          act: (s) => alive(s, t, 1.1, 1),
        },
      ],
    };
  },
};

export const LAST_DOOR_CLIPS: readonly Clip[] = [
  AT_THE_KEYHOLE,
  DING,
  THERE_WAS_ONE,
  VISITORS_CALL,
];
