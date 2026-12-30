/** Shots 9 to 11 and 13: the last door, the elevator, and who lives there. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { KEYHOLE } from "../shots/keyhole";
import { VISITORS } from "../shots/visitors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const LAST_DOOR = lineIn(9, "ep3-03-voltkit"),
  /** It leans in at "And...", and comes back glad at "not". */
  PEEKS = [1.65, 2.05] as const,
  NOT_AN_OVEN = 3;
const AT_THE_KEYHOLE: Clip = {
  shot: KEYHOLE,
  seconds: 4.2,
  moves(t, { who: [voltkit, pyranda] }) {
    const glad = ease(t, NOT_AN_OVEN, NOT_AN_OVEN + 0.3),
      peeks = ease(t, ...PEEKS) * (1 - glad),
      hop = bump(t, NOT_AN_OVEN + 0.05, NOT_AN_OVEN + 0.4);
    return {
      who: [
        {
          ...{ ...voltkit, says: undefined },
          at: { ...voltkit.at, x: voltkit.at.x + 0.07 - 0.12 * peeks },
          mouth: saying(LAST_DOOR, t, "open" as const, "happy"),
          tail: swaying(TAILS.pleased, t * 2.4, 9),
          arms: turning(
            both(SIDE.farHangs, SIDE.hangs),
            both(SIDE.farReaches, SIDE.reaches),
            Math.max(peeks, 0.8 * glad),
          ),
          act(s) {
            alive(s, t, 3.2, 0.7);
            leansBack(s, -8 * peeks + 2 * glad);
            bows(s, -3 * peeks - 3 * glad);
            s.move(0, -4 * hop);
          },
        },
        {
          ...pyranda,
          tail: swaying(TAILS.pleased, t, 5),
          act: (s) => alive(s, t, 4, 0.8),
        },
      ],
    };
  },
};

const DING_AT = 0.12,
  JUMP = { long: 0.42, high: 0.17 } as const,
  /** Mossloth's one step, and it takes its time. */
  STEPS = [1, 2] as const,
  STEP = 0.16;
const DING: Clip = {
  shot: shotOf(VISITORS, 10),
  seconds: 2.2,
  moves(t, { who: [mossloth, ...others] }) {
    const steps = bump(t, ...STEPS);
    return {
      state: { cabDoors: ease(t, 0.2, 0.75) },
      who: [
        {
          ...mossloth,
          at: { ...mossloth.at, x: mossloth.at.x + STEP * ease(t, ...STEPS) },
          act(s) {
            alive(s, t, 1.1, 0.8);
            s.move(1.5 * steps, -1.2 * steps);
            tilts(s, 3 * steps);
            s.shut(blinks(t, [0.72], 0.4));
          },
        },
        ...others.map((it, i): Actor => {
          const from = DING_AT + 0.03 * i,
            landed = from + JUMP.long,
            up = JUMP.high * bump(t, from, landed),
            shock = ease(t, from, from + 0.1) * (1 - 0.7 * ease(t, 0.9, 1.4));
          return {
            ...it,
            at: { ...it.at, up },
            legs: up > 0.015 ? hangingLegs(1, 3 + i) : undefined,
            arms: turning(both(FRONT.hangs), both(FRONT.startled), shock),
            act(s) {
              alive(s, t, 3, 0.7);
              const lands = bump(t, landed, landed + 0.18);
              s.squash(1 + 0.05 * lands, 1 - 0.07 * lands);
            },
          };
        }),
      ],
    };
  },
};

const AN_ELEVATOR = lineIn(11, "ep3-04-pyranda"),
  /** "...ELEVATOR", and its two hard beats. */
  ELEVATOR_AT = 1.02;
const THERE_WAS_ONE: Clip = {
  shot: shotOf(VISITORS, 11),
  seconds: 2.2,
  moves(t, { who: [voltkit, pyranda] }) {
    const flung = ease(t, ELEVATOR_AT - 0.12, ELEVATOR_AT + 0.1),
      beats =
        bump(t, ELEVATOR_AT - 0.05, ELEVATOR_AT + 0.25) +
        0.7 * bump(t, ELEVATOR_AT + 0.33, ELEVATOR_AT + 0.6);
    return {
      who: [
        {
          ...voltkit,
          act(s) {
            alive(s, t, 3.2, 0.7);
            s.shut(blinks(t, [0.7, 1.75]));
          },
        },
        {
          ...{ ...pyranda, says: undefined },
          mouth: saying(AN_ELEVATOR, t, "small" as const, "hurt"),
          arms: turning(both(FRONT.shows), both(FRONT.startled), flung),
          act(s) {
            alive(s, t, 7, 0.8);
            tilts(s, -5 + 3 * beats + 2.5 * swings(t, ELEVATOR_AT, 13, 4));
            s.move(0, -3 * beats);
            s.squash(1 - 0.03 * beats, 1 + 0.045 * beats);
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
