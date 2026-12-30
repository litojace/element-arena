/** Shots 44 to 51: Pyranda talks to the box, it answers, and somebody looks
 *  after them. */
import { alive, blinks } from "../../../engine/acting";
import { both, turning } from "../../../engine/arm-poses";
import { swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { changed } from "../../ep3/clips/changed";
import type { Clearing } from "../lake/ground";
import { HAT_WORN, hatLies } from "../props/bobble-hat";
import { crackFrom, mistOnIce, wetRim } from "../props/clear-window";
import { glacelle } from "../shots/last-door";
import {
  AT_ITS_CORNER,
  AT_ITS_END,
  CORNER,
  CRACK,
  HAT_AT,
  MITTS_ON_THE_LID,
  mossloth,
  NIGHT_LIGHT,
  P,
  setOf,
  setOfStanding,
  sits,
  stands,
  voltkitAsleep,
  WINDOW,
  type Set,
} from "../shots/scared-together";
import {
  CLAWS_OVER_THE_LID,
  leaningSunk,
  MIDDLE,
} from "../shots/stopped-trying";
import { shotOf, type LakeClip } from "./clip";
import { floating } from "./floats";
import { lineIn, saying } from "./lines";

/** Asleep, the two of them, each at its own pace. */
export const breathesAsleep =
  (t: number, pace = 1.1): Actor["act"] =>
  (s) =>
    alive(s, t, pace, 0.7);
const BOTH_ASLEEP = (t: number) => ({
  voltkit: { act: breathesAsleep(t, 1.4) },
  mossloth: { act: breathesAsleep(t) },
});
const sleepers = (t: number) =>
  changed([voltkitAsleep(), mossloth()], BOTH_ASLEEP(t));
const itsLight = (t: number) => swaying(NIGHT_LIGHT, t, 4);

const SMALL_LIGHT: LakeClip = {
  shot: shotOf("44"),
  moves: (t, { who }) => ({
    who: changed(who, {
      ...BOTH_ASLEEP(t),
      pyranda: { tail: itsLight(t), act: (s) => alive(s, t, 1.6, 0.8) },
    }),
  }),
};

/** Up to the dark, over to the box, and down on the last words. */
const LOOKS = { box: 2.05, down: 3.75 } as const;
const WHAT_IT_FEARS: LakeClip = {
  shot: shotOf("45"),
  faces: {
    pyranda: [
      { from: 0, mood: "worried" },
      { from: 0, mood: "worried", gaze: "up" },
      { from: 0, mood: "worried", gaze: "down" },
    ],
  },
  moves: (t, { who }) => ({
    who: changed(who, {
      ...BOTH_ASLEEP(t),
      pyranda: {
        tail: itsLight(t),
        gaze: t < LOOKS.box ? "up" : t < LOOKS.down ? undefined : "down",
        mouth: saying(lineIn(45, "ep4-pyranda-scared-of"), t, "shut"),
        act: (s) => {
          bows(
            s,
            -7 * (1 - ease(t, LOOKS.box - 0.1, LOOKS.box + 0.3)) +
              5 * ease(t, LOOKS.down - 0.1, LOOKS.down + 0.4),
          );
          alive(s, t, 1.6, 0.8);
          s.shut(blinks(t, [LOOKS.box - 0.08, LOOKS.down - 0.08, 5], 0.2));
        },
      },
    }),
  }),
};
const ASKS: LakeClip = {
  shot: shotOf("46"),
  faces: {
    pyranda: [
      { from: 0, mood: "worried", gaze: "down" },
      { from: 0, mood: "worried" },
    ],
  },
  moves: (t, { who }) => ({
    who: changed(who, {
      ...BOTH_ASLEEP(t),
      pyranda: {
        tail: itsLight(t),
        gaze: t < 0.2 ? "down" : undefined,
        mouth: saying(lineIn(46, "ep4-pyranda-are-you"), t, "shut"),
        act: (s) => {
          bows(s, mix(12, 0, ease(t, 0.12, 0.6)));
          alive(s, t, 1.6, 0.8);
          s.shut(blinks(t, [0.12], 0.2));
        },
      },
    }),
  }),
};

/** One knock comes, two go back. */
const KNOCKS = [1.6, 6, 6.3] as const,
  EACH_WAY = 0.07;
const knocked = (t: number) =>
  Math.max(
    ...KNOCKS.map((at) =>
      Math.min(
        clamp((t - at) / EACH_WAY),
        clamp((at + 3 * EACH_WAY - t) / EACH_WAY),
      ),
    ),
  );
const RISES = { from: 1.95, to: 2.4, mitts: 2.72 } as const;
const IN_ITS_LAP = both({ upper: 14, fore: 74 }, { upper: 18, fore: 68 });
const IT_KNOCKS: LakeClip = {
  shot: shotOf("47"),
  faces: {
    pyranda: [
      { from: 0, mood: "worried" },
      { from: 0, mood: "gentle" },
    ],
  },
  moves(t, still, props) {
    const set: Set = {
        ...{ ...CORNER, off: AT_ITS_CORNER },
        plank: { side: "right", out: knocked(t) },
      },
      up = ease(t, RISES.from, RISES.to),
      hears = bump(t, KNOCKS[0] + 0.05, KNOCKS[0] + 0.5),
      mitts = ease(t, RISES.to - 0.12, RISES.mitts),
      told = t >= 2.95,
      says = {
        tail: itsLight(t),
        mood: told ? "gentle" : "worried",
        mouth: saying(lineIn(47, "ep4-pyranda-together"), t, "shut"),
      } as const,
      act: Actor["act"] = (s) => {
        // (It doesn't jump: its ears have heard it, no more.)
        s.p.ears.scaleY *= 1 + 0.12 * hears;
        bows(s, mix(-2, -7, up));
        alive(s, t, 1.6, 0.8);
        s.shut(blinks(t, [0.7, RISES.from - 0.06, 5.7], 0.18));
      },
      atItsCorner = { x: MIDDLE.x - AT_ITS_CORNER, y: MIDDLE.y, up: 0 };
    // (Once it stands, the box is on its sheet, under its mitts.)
    const standing = t >= RISES.to - 0.12,
      pyranda = standing
        ? stands(set, {
            ...says,
            arms: turning(IN_ITS_LAP, MITTS_ON_THE_LID, mitts),
            act: (s) => {
              leansBack(s, -4 * mitts);
              act?.(s);
            },
          })
        : sits({ ...says, at: atItsCorner, sits: 1 - up, act });
    return {
      ...(standing ? setOfStanding : setOf)(props, set),
      who: [
        ...changed(
          still.who.filter(({ id }) => id !== "pyranda"),
          BOTH_ASLEEP(t),
        ),
        pyranda,
      ],
    };
  },
};

/** It bows so deep that the hat slides off its crown and down on the lid; its
 *  nose pushes it straight. (Its arms are too short for its own crown.) */
const HAT = { slips: 0.42, lands: 0.72, nudge: 1.5, cheek: 2.1 } as const,
  BOWS = 34;
/** The middle of its cuff as the hat leaves its bowed head. */
const OFF_ITS_CROWN = { x: P.x + 0.3, up: 0.68 } as const;
/** It lands askew and short of its place: so far the nose pushes it. */
const PUSHED = { by: 0.07, turn: -9 } as const;
/** Bent low over the lid, its cheek on the lid's edge. */
export const CHEEK_DOWN = -13;
const A_HAT: LakeClip = {
  shot: shotOf("48"),
  faces: { pyranda: [{ from: 0, mood: "gentle" }] },
  moves(t, _, props) {
    const slid = clamp((t - HAT.slips) / (HAT.lands - HAT.slips)),
      // (It falls: slow off the crown, faster and faster down.)
      fallen = slid ** 1.8,
      bow = ease(t, 0.02, HAT.slips) * (1 - ease(t, HAT.lands, 1.12)),
      nudge = bump(t, HAT.nudge - 0.24, HAT.nudge + 0.3),
      straight = ease(t, HAT.nudge - 0.1, HAT.nudge + 0.06),
      cheek = ease(t, HAT.cheek - 0.35, HAT.cheek + 0.05),
      off = t >= HAT.slips,
      { things, ...set } = setOfStanding(props, { frost: 0 });
    return {
      ...set,
      who: [
        ...sleepers(t),
        stands(
          {},
          {
            ...{ mood: "gentle", mouth: "shut", tail: itsLight(t) },
            without: off ? ["flame"] : [],
            arms: MITTS_ON_THE_LID,
            act: (s) => {
              leansBack(s, mix(-4, CHEEK_DOWN, cheek) - 9 * bow - 5 * nudge);
              bows(s, BOWS * bow + 5 * nudge);
              alive(s, t, 1.6, 0.6);
              s.shut(Math.max(blinks(t, [1.2], 0.18), 0.5 * cheek));
            },
          },
        ),
      ],
      things: [
        ...things,
        ...(off
          ? [
              hatLies(props.bobbleHat)(
                {
                  x:
                    mix(OFF_ITS_CROWN.x, HAT_AT.x - PUSHED.by, slid) +
                    PUSHED.by * straight,
                  y: slid < 0.5 ? MIDDLE.y + 0.02 : HAT_AT.y,
                  up:
                    mix(OFF_ITS_CROWN.up, HAT_AT.up, fallen) +
                    0.02 * bump(t, HAT.lands, HAT.lands + 0.16),
                },
                {
                  turn: mix(BOWS + 13, PUSHED.turn, slid) * (1 - straight),
                  layer: slid < 0.5 ? 190 : 3,
                  big: mix(HAT_WORN.side, 1, slid),
                },
              ),
            ]
          : []),
      ],
    };
  },
};

/** The warmth that helps the box melts the floor. */
const MELTS = { over: 1.2, tick: 1.5, cracks: 1.8, sinks: 2 } as const,
  SINKS = 5;
/** It opens at the flame, and spreads to under the box. */
const windowAt = (k: number): Clearing => ({
  x: mix(WINDOW.x - 0.85, WINDOW.x, k),
  y: WINDOW.y,
  ...{ rx: WINDOW.rx * mix(0.12, 1, k), ry: WINDOW.ry * mix(0.12, 1, k) },
});
interface OnTheWindow {
  melted?: Clearing;
  sunk: number;
  glows: number;
  /** Of the crack: how far it has run, how far it is shut again. */
  runs?: number;
  healed?: number;
  pyranda: Partial<Actor>;
}
const onTheWindow = (
  t: number,
  props: Parameters<LakeClip["moves"]>[2],
  { melted = WINDOW, sunk, glows, runs = 1, healed = 0, pyranda }: OnTheWindow,
) => {
  const seen = { above: 14, frost: 0, melted, sunk },
    { things, ...set } = setOfStanding(props, seen);
  return {
    ...set,
    who: [
      ...sleepers(t),
      stands(seen, {
        without: ["flame"],
        glows,
        tail: itsLight(t),
        ...pyranda,
      }),
    ],
    things: [
      ...things,
      wetRim(melted),
      ...(runs > 0 ? [crackFrom(CRACK, { long: 1.7, healed, runs })] : []),
      hatLies(props.bobbleHat)(
        { ...HAT_AT, up: HAT_AT.up + 0.006 * sunk },
        { turn: sunk },
      ),
    ],
  };
};
const THE_ICE: LakeClip = {
  shot: shotOf("49"),
  faces: {
    pyranda: [
      { from: 0, mood: "gentle" },
      { from: 0, mood: "worried" },
    ],
  },
  moves(t, _, props) {
    const hears = t >= MELTS.cracks + 0.04,
      // (Up to then it breathes; from then on nothing of it moves.)
      breath = Math.min(t, MELTS.cracks);
    return onTheWindow(t, props, {
      melted: windowAt(ease(t, 0, MELTS.over)),
      glows: mix(1, 1.6, ease(t, 0, 1)),
      runs:
        0.14 * clamp((t - MELTS.tick) / 0.05) +
        0.86 * clamp((t - MELTS.cracks) / 0.16),
      sunk:
        SINKS * ease(t, MELTS.sinks, MELTS.sinks + 0.14) +
        1.2 * swings(t, MELTS.sinks + 0.14, 14, 7),
      pyranda: {
        mood: hears ? "worried" : "gentle",
        mouth: hears ? "eek" : "shut",
        act: (s) => {
          leansBack(s, CHEEK_DOWN);
          alive(s, breath, 1.6, 0.6);
          s.p.ears.scaleY *= 1 + 0.1 * ease(t, 1.82, 1.92);
          s.shut(hears ? 0 : 0.5);
        },
      },
    });
  },
};
const HEALS = { over: 0.8, level: 1.2 } as const;
const SHUTS_AGAIN: LakeClip = {
  shot: shotOf("50"),
  faces: { pyranda: [{ from: 0, mood: "worried" }] },
  moves(t, _, props) {
    const healed = ease(t, 0, HEALS.over),
      sighs = bump(t, 0.95, 1.65),
      now = onTheWindow(t, props, {
        ...{ healed, glows: 1.4 },
        sunk: SINKS * (1 - ease(t, 0.75, HEALS.level)),
        pyranda: {
          mood: "worried",
          mouth: t < 0.85 ? "eek" : t < 1.05 ? "small" : "shut",
          says: t > 1.05 && t < 1.45 ? "round" : undefined,
          act: (s) => {
            leansBack(s, CHEEK_DOWN + 3 * ease(t, 0.85, 1.4));
            alive(s, Math.max(0, t - 0.85), 1.6, 0.8);
            s.squash(1 + 0.02 * sighs, 1 - 0.03 * sighs);
            s.shut(blinks(t, [0.8, 1.3], 0.22));
          },
        },
      });
    return {
      ...now,
      things: [
        ...now.things,
        // From its far end: whose breath that is, nobody sees yet.
        mistOnIce(
          { x: CRACK.x + 1.7 * (1 - healed), y: CRACK.y },
          0.9,
          ease(t, 0, 0.1) * (1 - ease(t, HEALS.over, 1.1)),
        ),
      ],
    };
  },
};

const FLOATS_DOWN = { from: 3.05, to: 1.2, by: 0.8 } as const,
  SITS = { from: 1.8, to: 2.8 } as const;
/** Mossloth sinks forward all through it; its claws are off the lid first. */
const slides = (t: number): Actor => {
  const slipped = ease(t, 0.5, 1.1);
  const sunk = leaningSunk(ease(t, 0.2, 3.5));
  return {
    ...sunk,
    ...(slipped < 1 ? { before: CLAWS_OVER_THE_LID.before } : {}),
    arms: turning(CLAWS_OVER_THE_LID.arms, sunk.arms!, slipped),
  };
};
const KEEPS_THE_FLOOR: LakeClip = {
  shot: shotOf("51"),
  faces: {
    pyranda: [
      { from: 0, mood: "worried" },
      { from: 0, mood: "gentle" },
      { from: 0, mood: "gentle", gaze: "up" },
    ],
  },
  moves(t, still, props) {
    const down = ease(t, SITS.from, SITS.to),
      sees = t >= 0.45,
      set: Set = { frost: 0, melted: WINDOW },
      kind = still.who.find(({ id }) => id === "glacelle")!,
      comes = 1 - (1 - clamp(t / FLOATS_DOWN.by)) ** 2,
      says: Partial<Actor> = {
        ...{ without: ["flame"], tail: itsLight(t), mouth: "shut" },
        mood: sees ? "gentle" : "worried",
        gaze: sees && t < 2.9 ? "up" : undefined,
        act: (s) => {
          leansBack(
            s,
            mix(mix(CHEEK_DOWN + 3, 0, ease(t, 0.4, 0.9)), -9, down),
          );
          bows(s, mix(-6 * ease(t, 0.4, 0.9), 4, ease(t, 2.7, 3.3)));
          alive(s, t, 1.5, 0.8);
          s.shut(Math.max(blinks(t, [0.42, 2], 0.18), ease(t, 2.9, 3.4)));
        },
      },
      standing = t < SITS.from,
      { things, ...rest } = (standing ? setOfStanding : setOf)(props, set);
    return {
      ...rest,
      who: [
        ...changed([voltkitAsleep()], BOTH_ASLEEP(t)),
        glacelle({
          ...kind,
          at: floating(
            { ...kind.at, up: mix(FLOATS_DOWN.from, FLOATS_DOWN.to, comes) },
            t,
          ),
          says: undefined,
          mouth: saying(lineIn(51, "ep4-glacelle-floor"), t, "shut"),
          act: (s) => {
            leansBack(s, 5 * (1 - comes));
            alive(s, t, 1.8, 0.7);
            s.shut(blinks(t, [1.75], 0.2));
          },
        }),
        standing
          ? stands(set, {
              ...says,
              arms: turning(
                MITTS_ON_THE_LID,
                IN_ITS_LAP,
                ease(t, SITS.from - 0.25, SITS.from),
              ),
            })
          : sits({
              ...says,
              at: { ...P, x: mix(MIDDLE.x - AT_ITS_END, P.x, down) },
              sits: down,
            }),
        slides(t),
      ],
      things: [
        ...things,
        wetRim(WINDOW),
        crackFrom(CRACK, { long: 1.7, healed: 1 }),
        hatLies(props.bobbleHat)(HAT_AT),
      ],
    };
  },
};

export const SCARED_TOGETHER_CLIPS: readonly LakeClip[] = [
  ...[SMALL_LIGHT, WHAT_IT_FEARS, ASKS, IT_KNOCKS],
  ...[A_HAT, THE_ICE, SHUTS_AGAIN, KEEPS_THE_FLOOR],
];
