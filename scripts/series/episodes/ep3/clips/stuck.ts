/** Shots 19 to 22 and 24: stuck to the tail. Voltkit kicks and swings on it,
 *  the box in its arms; what is said is said over that. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { hangingLegs } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import type { RoofThings } from "../props/roof-things";
import {
  coilemurPulls,
  HANGS_ON_TAIL,
  hungBox,
  standsAt,
  voltkitStuck,
} from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import {
  BOX,
  HEIGHTS,
  hangingBy,
  HITCHED,
  ON_THE_POST,
  onThePost,
} from "./hangs-by-the-coat";
import { PUSHES_OFF } from "../plan/moments";
import { HOLDS, UPRIGHT } from "../props/pulling-tail";
import { lineIn, saying } from "./lines";
import { GETS, pushesOff } from "./pushes-off";
import { namedMouth, type MouthMark } from "./named-mouth";
import {
  swungAlong,
  swungTail,
  toAndFro,
  together,
  weighs,
  type Swing,
} from "./swinging";

const TURN = Math.PI * 2;
interface Hanging {
  swingAt: (t: number) => Swing;
  /** One leg up and the other down, from -1 to 1. */
  kicks: number;
  coilemur?: Partial<Actor>;
  voltkit?: Partial<Actor>;
  /** How far one foot feels for the floor, 0 to 1. */
  seeks?: number;
}
/** How much later than Voltkit, in seconds, and how much further. */
const BOX_SWINGS = { late: 0.12, far: 1.5 } as const;
/** The two as they are at a moment of any of these shots. */
/** How far down a foot feels for the floor, in rig units. */
const SEEKS_BY = 3;
/** It feels for it twice in `seconds`, and finds nothing. */
const seeking = (t: number, from: number, seconds: number) =>
  t < from || t > from + seconds
    ? 0
    : Math.sin(((t - from) / seconds) * TURN) ** 2;
export function stuck(
  metal: RoofThings["metal"],
  t: number,
  { swingAt, kicks, seeks = 0, coilemur, voltkit }: Hanging,
): Actor[] {
  const swing = swingAt(t),
    // The box swings after the body, and a little further.
    box = hungBox(
      BOX_SWINGS.far * swingAt(t - BOX_SWINGS.late).turn - swing.turn,
    ),
    it = voltkitStuck({ box, ...voltkit });
  return [
    coilemurPulls(metal, coilemur, swungTail(HOLDS, swing)),
    {
      ...it,
      ...swungAlong(it, swing),
      legs: hangingLegs(kicks, 5).map((leg) =>
        leg.leg === "legL"
          ? { ...leg, foot: { ...leg.foot, y: leg.foot.y + SEEKS_BY * seeks } }
          : leg,
      ),
      act(s) {
        it.act?.(s);
        weighs(s, swing);
      },
    },
  ];
}
/** Hanging there with nothing left to try. */
const IDLE = { far: 0.022, high: 0.007, turn: 2.4, pace: 0.5 } as const;
export const idles = (t: number) => ({
  swingAt: (at: number) => toAndFro(at, IDLE),
  kicks: 0.35 * Math.sin(TURN * 0.8 * t),
});
/** Coilemur rocks on its feet as it speaks, from -1 to 1; its tail follows. */
const ROCKS = { pace: 0.55, head: 3.5, late: 0.18 } as const;
const rocks = (t: number) => Math.sin(TURN * ROCKS.pace * t);
/** What hangs on that tail is rocked along. */
const rocked = (t: number, much = 1): Swing => ({
  right: 0.03 * much * rocks(t - ROCKS.late),
  up: 0,
  turn: 2.4 * much * rocks(t - ROCKS.late),
});
const REST = both(FRONT.hangs);

/** Where onThePost (hangs-by-the-coat.ts) has to stand from, for a tail that is
 *  upright so far from `owner`. */
export const stuckBeside = (owner: Actor["at"]): Actor["at"] => ({
  ...owner,
  x: owner.x + ON_THE_POST.beside - UPRIGHT * HEIGHTS,
});

const LET_GO = lineIn(19, "ep3-09-voltkit"),
  { back: BACK } = PUSHES_OFF,
  { offAt, pushing, runs } = pushesOff(PUSHES_OFF);
/** From Voltkit to the right, until one sees what holds it, and whose it is. */
const GOES_RIGHT = {
  at: [7.62, 8],
  wide: [1.75, 2.3],
  in: [0.1, 1.15],
} as const;
/** The tail is pulled along, and springs back with it. */
const pushSwing = (t: number): Swing => {
  const off = offAt(t),
    again = swings(t, BACK, 14, 3.6);
  return together(
    toAndFro(t, { far: 0.012, high: 0.008, turn: 2, pace: 1.1 }),
    {
      right: -GETS.bends * 1.5 * off + 0.09 * again,
      up: -0.03 * again,
      turn: -6 * off + 7 * again,
    },
  );
};
/** By its back, as in the cold open, until it is pulled back; then it has
 *  rolled round the tail, and is turned to us. */
function pushing19(
  metal: RoofThings["metal"],
  still: readonly Actor[],
  t: number,
) {
  const swing = pushSwing(t),
    runsNow = pushing(t);
  const coilemur = coilemurPulls(
    metal,
    { act: (s) => alive(s, t, 2.1, 0.8) },
    swungTail(HOLDS, swing),
  );
  const it = onThePost(stuckBeside(still[0].at), {
    ...{ swing, off: GETS.off * offAt(t), goggles: 0.13 },
    legs: runs(hangingBy(pushSwing, t), t),
    box: {
      ...BOX,
      up: HITCHED.up + 1.4 * runsNow,
      tip: HITCHED.tip + 3 * runsNow,
    },
  });
  return [
    coilemur,
    {
      ...it,
      mood: "determined",
      mouth: saying(LET_GO, t, "strained" as const, "determined"),
      act(s) {
        alive(s, t, 4, 0.5);
        bows(s, 4 + 5 * runsNow);
        weighs(s, swing);
      },
    },
  ] satisfies Actor[];
}
const KICKING: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 19),
  seconds: 2,
  faces: { voltkit: [{ from: 0, mood: "determined", plain: true }] },
  moves(t, { who }, { metal }) {
    const k = ease(t, ...GOES_RIGHT.in),
      lens = standsAt(
        mix(...GOES_RIGHT.at, k),
        mix(...GOES_RIGHT.wide, k),
        1180,
      );
    if (t < BACK) return { lens, who: pushing19(metal, who, t) };
    const hit = bump(t, BACK, BACK + 0.22);
    return {
      lens,
      who: stuck(metal, t, {
        swingAt: pushSwing,
        kicks: 0.6 * swings(t, BACK, 14, 3),
        coilemur: { act: (s) => alive(s, t, 2.1, 0.8) },
        voltkit: {
          mouth: saying(LET_GO, t, "flat" as const, "worried"),
          act(s) {
            tilts(s, 5 - 8 * hit);
            s.squash(1 + 0.08 * hit, 1 - 0.08 * hit);
            s.shut(blinks(t, [BACK - 0.02, 1.8], 0.2));
          },
        },
      }),
    };
  },
};

const NOT_HOLDING = lineIn(20, "ep3-10-coilemur");
const EMPTY_MITTS: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 20),
  seconds: 3.6,
  moves(t, _, { metal }) {
    // Up at "holding", wide apart at "close", and there they stay.
    const up = ease(t, 0.25, 0.65),
      sweet = ease(t, 1.9, 2.5);
    return {
      who: stuck(metal, t, {
        ...idles(t),
        swingAt: (at) => together(idles(t).swingAt(at), rocked(at)),
        coilemur: {
          ...{ gaze: undefined },
          mouth: saying(NOT_HOLDING, t, "shut" as const),
          arms: turning(REST, both(FRONT.up), up).map((it) => ({
            ...it,
            bones: it.bones && {
              ...it.bones,
              fore: it.bones.fore + 5 * up * Math.sin(t * 4),
            },
          })),
          act(s) {
            alive(s, t, 2.1, 0.8);
            tilts(s, ROCKS.head * rocks(t) - 4 * bump(t, 0.2, 1.7) + 7 * sweet);
            s.shut(blinks(t, [1.75, 3.5]));
          },
        },
        voltkit: {
          ...{ mouth: "flat", gaze: "right" },
          act(s) {
            tilts(s, 5);
            s.shut(blinks(t, [1.2, 3.3], 0.22));
          },
        },
      }),
    };
  },
};

const THE_TAG = lineIn(21, "ep3-11-coilemur"),
  /** Its paw is on the tag until "That's me". */
  READS_UNTIL = 2.2,
  ME = 2.65,
  HOP_LATE = 0.13,
  OPEN_IT = 4.9,
  /** As shot 20 has it, it still faces us; and shot 22 finds it turned. */
  TURNS = 0.14;
const READS_THE_TAG: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 21),
  seconds: 6,
  moves(t, _, { metal }) {
    // The tail brings it round, past its place and back.
    const comesAt = (at: number) => 1 - ease(at, 0, 0.55),
      { swingAt, kicks } = idles(t),
      reads = 1 - ease(t, READS_UNTIL, READS_UNTIL + 0.3),
      hop = bump(t, ME, ME + 0.34),
      asks = ease(t, 3.5, 4);
    return {
      who: stuck(metal, t, {
        swingAt(at) {
          const comes = comesAt(at),
            past = swings(at, 0.45, 9, 3.2);
          return together(swingAt(at), rocked(at, 0.7), {
            right: -0.02 * comes + 0.05 * past,
            // (Its owner's hop goes along the tail to it.)
            up:
              0.12 * comes +
              0.02 * past +
              0.07 * bump(at, ME + HOP_LATE, ME + HOP_LATE + 0.32) -
              0.02 * swings(at, ME + HOP_LATE + 0.32, 14, 5),
            turn: -11 * comes + 9 * past,
          });
        },
        kicks: kicks + 1.2 * comesAt(t),
        seeks: seeking(t, 0.95, 1.4),
        coilemur: {
          ...{ facing: t < TURNS ? "down" : "left", gaze: undefined },
          mouth: saying(THE_TAG, t, "shut" as const),
          arms:
            t < TURNS
              ? both(FRONT.hangs)
              : turning(
                  both(SIDE.farHangs, SIDE.hangs),
                  both(SIDE.farReaches, SIDE.points),
                  ease(t, 0.25, 0.55) * Math.max(0.45, reads),
                ),
          act(s) {
            alive(s, t, 2.1, 0.8);
            // (Along the tag, word by word.)
            if (t >= TURNS)
              bows(s, reads * (7 + 2 * Math.sin(t * 5)) - 5 * asks);
            s.move(0, -3.5 * hop - 2.5 * bump(t, 0.02, 0.28));
            s.squash(1 - 0.03 * hop, 1 + 0.05 * hop);
            s.shut(blinks(t, [2.25, 4.1]));
          },
        },
        voltkit: {
          ...{ gaze: "right" },
          // Polite, up to "...till I open it".
          mouth: t < OPEN_IT ? "shut" : "small",
          act(s) {
            tilts(s, 5 - 6 * ease(t, 4.9, 5.3));
            s.shut(blinks(t, [1.6, 5.1], 0.22));
          },
        },
      }),
    };
  },
};

const DO_NOT_OPEN = lineIn(22, "ep3-12-pyranda");
const IT_SAYS: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 22),
  seconds: 2.5,
  moves(t, { who }, { metal }) {
    // Both mitts go up a little more with each word of "do not open".
    const steps = ease(t, 0.02, 0.4),
      back = ease(t, 0.52, 0.72);
    const beats = [1.2, 1.4, 1.7].reduce(
        (sum, at) => sum + bump(t, at - 0.06, at + 0.16),
        0,
      ),
      up = ease(t, 0.4, 0.66);
    return {
      who: [
        ...stuck(metal, t, {
          ...idles(t),
          coilemur: {
            ...{ gaze: undefined, facing: t < TURNS ? "left" : "down" },
            arms: t < TURNS ? both(SIDE.farHangs, SIDE.hangs) : REST,
            act(s) {
              alive(s, t, 2.1, 0.8);
              s.move(0, -2.5 * bump(t, 0.02, 0.28));
            },
          },
          voltkit: { mouth: "small", gaze: "left" },
        }),
        ...who.flatMap((it): Actor[] => {
          if (it.id === "mossloth")
            return [{ ...it, act: (s) => alive(s, t, 1.1, 1) }];
          if (it.id !== "pyranda") return [];
          return [
            {
              ...{ ...it, says: undefined },
              // Out from beside the others, and half a step back.
              at: {
                ...it.at,
                y: it.at.y - 0.6 * (1 - steps) - 0.22 * back,
                up:
                  0.035 * bump(t, 0.02, 0.2) +
                  0.035 * bump(t, 0.21, 0.39) +
                  0.025 * bump(t, 0.52, 0.72),
              },
              tail: { ...TAILS.stiff, fire: 0.55 },
              mouth: saying(DO_NOT_OPEN, t, "small" as const, "worried"),
              arms: turning(REST, both(FRONT.up), up).map((pose) => ({
                ...pose,
                bones: pose.bones && {
                  upper: pose.bones.upper + 6 * beats,
                  fore: pose.bones.fore + 2.6 * up * Math.sin(TURN * 6 * t),
                },
              })),
              act(s) {
                alive(s, t, 3, 1);
                s.squash(1 - 0.02 * beats, 1 + 0.025 * beats);
                s.shut(blinks(t, [0.5]));
              },
            },
          ];
        }),
      ],
    };
  },
};

/** Without a sound: "Run." */
const RUN: readonly MouthMark[] = [
  { at: 0.36, shape: "pucker" },
  { at: 0.48, shape: "wide" },
  { at: 0.68, shape: "teeth" },
  { at: 0.84, shape: "closed" },
];
const SAID = 0.88;
const STEPS_BACK = [0.82, 1.02] as const;
const MOUTHS_RUN: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 24),
  seconds: 1.1,
  moves(t, { who }, { metal }) {
    return {
      who: [
        ...stuck(metal, t, {
          ...idles(t),
          coilemur: {
            ...{ mood: "happy", gaze: undefined },
            act: (s) => alive(s, t, 2.1, 0.8),
          },
          voltkit: {
            ...{
              gaze: "left",
              mouth: (t < SAID ? namedMouth(RUN, t) : undefined) ?? "eek",
            },
            act: (s) => tilts(s, -6 + 3 * bump(t, 0.4, 0.85)),
          },
        }),
        ...who
          .filter(({ id }) => id === "pyranda")
          .map((it): Actor => ({
            ...it,
            act(s) {
              alive(s, t, 3, 1);
              // It has understood: one foot back.
              s.move(0, -1.6 * bump(t, ...STEPS_BACK));
              leansBack(s, 5 * ease(t, ...STEPS_BACK));
            },
            at: { ...it.at, x: it.at.x - 0.1 * ease(t, ...STEPS_BACK) },
          })),
      ],
    };
  },
};

export const STUCK: readonly Clip[] = [
  KICKING,
  EMPTY_MITTS,
  READS_THE_TAG,
  IT_SAYS,
  MOUTHS_RUN,
];
