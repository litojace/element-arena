/** Shots 53 and 55 to 60: the chalk that nobody holds, and the morning after. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, turning } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { chalkTip } from "../../../props/box-rewritten";
import { bows, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { changed } from "../../ep3/clips/changed";
import { armAgainstIce } from "../cast/ink-from-below";
import { DOOR } from "../lake/map";
import { facing } from "../lake/views";
import { HAT_WORN, hatLies } from "../props/bobble-hat";
import { chalkDust, chalkOnMoss, chalkShade, chalkStub } from "../props/chalk";
import { heartLights } from "../props/heart-lights";
import { holdsSandwich, sandwichAt, snowCap } from "../props/morning-things";
import { snowHeap } from "../props/snow-heap";
import { snowPuff } from "../props/snow-puff";
import {
  afterwards,
  BLOCK_WAS,
  inItsHat,
  MITT_ON_ICE,
  morning,
  mosslothSunk,
  ON_THE_LID,
  onFront,
  overTheSandwich,
  sleepsSitting,
  SLUMPS,
  STEPS_BACK,
  stretches,
  takesItsHat,
} from "../shots/good-morning";
import { ABOVE } from "../shots/last-door";
import {
  CORNER,
  HAT_AT,
  NIGHT_LIGHT,
  P,
  voltkitAsleep,
} from "../shots/scared-together";
import { leaningSunk, MIDDLE } from "../shots/stopped-trying";
import { shotOf, type LakeClip } from "./clip";
import { floating } from "./floats";
import { lineIn, saying } from "./lines";
import { onWay, walkOver } from "./on-its-way";
import { breathesAsleep } from "./scared-together";

/** It lies on the lid's edge, stands up, comes down on the wood, rubs, writes,
 *  and is gone behind the leaves: the new number stands there alone. */
const CHALK = {
    ...{ stands: 0.8, up: 1.05, there: 1.3 },
    ...{ rubs: 1.3, rubbed: 1.8, writes: 2, written: 3.1 },
    ...{ leaves: 3.25, gone: 3.8 },
  } as const,
  UNDER_THE_LEAVES = onFront(54, 24);
const NOBODY: LakeClip = {
  shot: shotOf("53"),
  rewrites: true,
  moves(t, still) {
    const tip = chalkTip(7, 6),
      rubbed = clamp((t - CHALK.rubs) / (CHALK.rubbed - CHALK.rubs)),
      written = ease(t, CHALK.writes, CHALK.written),
      up = ease(t, CHALK.stands, CHALK.up),
      there = ease(t, CHALK.up, CHALK.there),
      // (Down from the lid to the old number, and up to where the new begins.)
      on =
        t < CHALK.rubbed
          ? tip.rubs(rubbed)
          : (() => {
              const from = tip.rubs(1),
                to = tip.writes(written),
                k = ease(t, CHALK.rubbed, CHALK.writes);
              return { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k) };
            })(),
      wood = onFront(on.x, -on.y),
      back = ease(t, CHALK.leaves, CHALK.gone),
      writes = {
        ...wood,
        x: mix(ON_THE_LID.x, wood.x, there),
        up:
          mix(ON_THE_LID.up, wood.up, there) +
          0.05 * bump(t, CHALK.up, CHALK.there),
      },
      at = {
        ...writes,
        x: mix(writes.x, UNDER_THE_LEAVES.x, back),
        up: mix(writes.up, UNDER_THE_LEAVES.up, back),
      },
      turn = mix(mix(84, 16, up), 28, there),
      dust = ease(t, CHALK.rubs, CHALK.rubs + 0.3),
      falls = ease(t, CHALK.rubs, 4.2);
    return {
      rewriting: { rubbed, written },
      who: changed(still.who, {
        voltkit: { act: breathesAsleep(t, 1.4) },
        pyranda: { act: breathesAsleep(t, 1.6) },
        mossloth: {
          act: breathesAsleep(t),
          before: t < CHALK.rubs + 0.25 ? [] : [chalkOnMoss],
        },
      }),
      things: [
        ...(still.things ?? []).slice(0, -1),
        ...(back < 1
          ? [
              chalkShade(UNDER_THE_LEAVES, at, up * (1 - back)),
              chalkStub(at, turn),
            ]
          : []),
        ...(dust > 0.05
          ? [chalkDust(onFront(24, mix(24, 13, falls)), 6 + 8 * falls)]
          : []),
      ],
    };
  },
};

/** Its flame, low, at the end of the tail that lies out to the left. */
const LAST_LIGHT = { x: 24.7, y: MIDDLE.y, up: 0.32 } as const;
const UNDER_ITS_MITT: LakeClip = {
  shot: shotOf("55"),
  moves: (t, { who }) => ({
    overMirror: armAgainstIce(MITT_ON_ICE, {
      risen: 0.86 * ease(t, 0, 1.1) + 0.14 * ease(t, 1.15, 1.4),
    }),
    onlyLight: { at: LAST_LIGHT, k: ease(t, 1.85, 2.3) },
    who: changed(who, {
      voltkit: { act: breathesAsleep(t, 1.4) },
      pyranda: { act: breathesAsleep(t, 1.6) },
    }),
  }),
};

/** The cap of snow on the lintel tips, and comes down. */
const SLIDES = { from: 0.45, lands: 1.1, far: 98 } as const;
const THE_DOOR: LakeClip = {
  shot: shotOf("56"),
  moves(t) {
    const k = clamp((t - SLIDES.from) / (SLIDES.lands - SLIDES.from)),
      lands = { x: DOOR.x + 0.78, y: DOOR.y + 0.1, up: 0 };
    return {
      who: [],
      things: [
        ...(k < 1 ? [snowCap(SLIDES.far * k ** 2.2)] : []),
        snowHeap(lands, ease(t, SLIDES.lands - 0.04, SLIDES.lands + 0.08)),
        snowPuff(lands, { since: t - SLIDES.lands + 0.03, strong: 0.8 }),
      ],
    };
  },
};

/** Eyes open, the 6, a breath up for a scream, and out again; two pats on the
 *  hat, and a flick from below: it flies up and comes down on its head. (Its
 *  arm is too short to put it there.) */
const WAKES = {
  ...{ eyes: 0.3, breath: 1.5, stands: 1.95, out: 2, calm: 2.25 },
  ...{ turns: 2.2, pats: [2.42, 2.7], takes: 2.84, on: 3.3, away: 3.7 },
} as const;
const HAT_TUGGED = { x: MIDDLE.x - 0.14, up: HAT_AT.up - 0.04 } as const,
  HAT_ON_CROWN = { x: P.x - 0.13, up: 0.74 } as const;
/** So high over a straight way the flick throws it. */
const FLICKED = 0.3;
const patted = (t: number) =>
  Math.max(...WAKES.pats.map((at) => bump(t, at - 0.13, at + 0.13)));
/** Sitting asleep, then up on its feet with its breath, still turned to the
 *  box. */
const wakesUp = (t: number): Actor => {
  const eyes = ease(t, WAKES.eyes, WAKES.eyes + 0.22),
    up = ease(t, WAKES.breath, WAKES.stands),
    head = ease(t, WAKES.eyes + 0.1, WAKES.eyes + 0.5),
    asleep = sleepsSitting(),
    hang = both({ upper: -12, fore: 32 }, { upper: 55, fore: 28 });
  return sleepsSitting({
    at: { x: mix(P.x - 0.13, STEPS_BACK.x, up), y: P.y, up: -0.03 * (1 - up) },
    ...{ sits: 1 - up, tilt: SLUMPS * (1 - up) },
    tail: {
      bends: NIGHT_LIGHT.bends.map((it) => it + SLUMPS * (1 - up)),
    },
    glows: mix(0.45, 1, up),
    mood: t < WAKES.eyes ? "gentle" : "worried",
    mouth: t < WAKES.breath + 0.08 ? "shut" : t < WAKES.out ? "agape" : "small",
    says: t >= WAKES.out ? "round" : undefined,
    arms: turning(asleep.arms!, hang, up),
    act: (s) => {
      const drawn = ease(t, WAKES.breath, WAKES.stands) * (1 - ease(t, 2, 2.2));
      s.shut(Math.max(1 - eyes, blinks(t, [0.95], 0.16)));
      s.squash(
        mix(1.06, 1, up) - 0.03 * drawn,
        mix(0.88, 1, up) + 0.05 * drawn,
      );
      leansBack(s, mix(-25, 0, Math.max(up, 0.35 * head)) + 7 * drawn);
      bows(s, mix(-22, 0, Math.max(up, 0.6 * head)));
      s.p.ears.scaleY *= 1 + 0.14 * ease(t, 0.42, 0.6) * (1 - ease(t, 2, 2.3));
    },
  });
};
/** Turned to us, its mitt at the hat, and the hat on its way up. */
const AT_THE_HAT = { upper: 122, fore: 134 },
  FLICKS = { upper: 136, fore: 172 };
const putsItOn = (t: number): Actor => {
  const still = takesItsHat(),
    reach = ease(t, WAKES.turns, WAKES.pats[0] - 0.1),
    flies = ease(t, WAKES.takes, WAKES.on),
    // (Down a little under the cuff first, then up with all it has.)
    dips = bump(t, WAKES.takes - 0.16, WAKES.takes + 0.02),
    flick = ease(t, WAKES.takes - 0.04, WAKES.takes + 0.08),
    here = reach * (1 - ease(t, WAKES.on - 0.12, WAKES.away));
  return {
    ...still,
    arms: [
      arm("armL", FRONT.hangs),
      arm(
        "armR",
        between(
          FRONT.hangs,
          between(AT_THE_HAT, FLICKS, flick),
          here * (1 - 0.35 * dips),
        ),
      ),
    ],
    without: t < WAKES.on ? ["flame"] : [],
    mood: "gentle",
    act(s) {
      tilts(s, -8 * (1 - flies));
      // (The hat lands on it.)
      s.p.head.y += 2.4 * bump(t, WAKES.on - 0.03, WAKES.on + 0.26);
      s.p.body.y -= 1.2 * patted(t);
      s.shut(blinks(t, [WAKES.on - 0.02], 0.22));
    },
  };
};
/** Its ears have heard the breath; during the line it gets up, and comes out
 *  behind Pyranda to the left. */
const COMES_OUT = { up: 2.7, goes: 2.95, there: 4.15 } as const,
  STRETCHES_AT = stretches({}).at,
  ASLEEP_AT = voltkitAsleep().at,
  OUT = walkOver({ from: ASLEEP_AT.x, to: STRETCHES_AT.x, stops: true });
const voltkitWakes = (t: number): Actor => {
  const hears = ease(t, WAKES.breath + 0.05, WAKES.breath + 0.2);
  if (t < COMES_OUT.goes) {
    const up = ease(t, COMES_OUT.up, COMES_OUT.goes);
    return voltkitAsleep({
      ...{ sits: 1 - up, at: { ...ASLEEP_AT, up: ASLEEP_AT.up * (1 - up) } },
      act: (s) => {
        s.shut(1 - 0.6 * up);
        bows(s, 8 - 6 * hears);
        alive(s, t, 1.4, 0.7);
        s.p.ears.rotation -= s.side * 0.12 * hears;
        s.p.ears.scaleY *= 1 + 0.16 * hears;
      },
    });
  }
  const k = clamp((t - COMES_OUT.goes) / (COMES_OUT.there - COMES_OUT.goes)),
    x = mix(ASLEEP_AT.x, STRETCHES_AT.x, k),
    at = { x, y: mix(ASLEEP_AT.y, STRETCHES_AT.y, ease(k, 0, 0.6)), up: 0 };
  if (k < 1)
    return {
      ...{ id: "voltkit", at, tail: TAILS.streams, mouth: "shut" },
      ...onWay("voltkit", OUT, x),
      act: (s) => {
        s.shut(0.55);
        alive(s, t, 1.8, 0.6);
      },
    };
  return stretches({
    mouth: "shut",
    arms: both(between(FRONT.hangs, FRONT.up, ease(t, COMES_OUT.there, 4.33))),
    act: (s) => s.shut(ease(t, COMES_OUT.there, 4.3)),
  });
};
const GOOD_MORNING: LakeClip = {
  shot: shotOf("57"),
  faces: {
    pyranda: [
      { from: 0, mood: "worried" },
      { from: 0, mood: "gentle" },
      { from: 0, mood: "gentle", gaze: "right" },
    ],
    voltkit: [{ from: 0, mood: "normal" }],
  },
  moves(t, still, props) {
    const wider = ease(t, 2.75, 3.9),
      set = morning(CORNER.above, CORNER.turn),
      turned = t >= WAKES.turns,
      away = t >= WAKES.away,
      line = saying(
        lineIn(57, "ep4-pyranda-morning"),
        t,
        t < WAKES.calm ? "small" : "shut",
      ),
      // (Thrown: as fast sideways all the way, slower at the top.)
      lifts = clamp((t - WAKES.takes) / (WAKES.on - WAKES.takes)),
      tug = ease(t, WAKES.takes - 0.1, WAKES.takes + 0.04),
      from = {
        x: mix(HAT_AT.x, HAT_TUGGED.x, tug),
        up: mix(HAT_AT.up, HAT_TUGGED.up, tug) - 0.02 * patted(t),
      };
    const pyranda: Actor = !turned
      ? wakesUp(t)
      : !away
        ? {
            ...putsItOn(t),
            mouth: line,
            gaze: t < WAKES.on ? "right" : undefined,
          }
        : inItsHat({
            ...{
              at: STEPS_BACK,
              mouth: line,
              tail: swaying(NIGHT_LIGHT, t, 4),
            },
            act: (s) => {
              alive(s, t, 1.8, 0.8);
              s.shut(blinks(t, [3.62], 0.2));
            },
          });
    return {
      lens: facing(mix(25.93, 25.45, wider), mix(2.64, 3.05, wider), {
        ...{ y: MIDDLE.y, feet: 1150, down: ABOVE },
      }),
      who: [
        voltkitWakes(t),
        pyranda,
        mosslothSunk({
          act: (s) => {
            still.who.find(({ id }) => id === "mossloth")!.act?.(s);
            alive(s, t, 1.1, 0.7);
          },
        }),
      ],
      things: [
        ...set.things,
        ...(t < WAKES.on
          ? [
              hatLies(props.bobbleHat)(
                {
                  x: mix(from.x, HAT_ON_CROWN.x, lifts),
                  y: lifts > 0.35 ? P.y + 0.02 : HAT_AT.y - 0.18 * tug,
                  up:
                    mix(from.up, HAT_ON_CROWN.up, lifts) +
                    FLICKED * 4 * lifts * (1 - lifts),
                },
                {
                  turn: mix(-29 * tug, 0, lifts),
                  layer: lifts > 0.35 ? 190 : tug > 0 ? 0 : 3,
                  big: mix(1, HAT_WORN.front, ease(lifts, 0.35, 1)),
                },
              ),
            ]
          : []),
      ],
    };
  },
};

/** It stares; one bite; its eyes; one word. */
const BITE = { dips: 0.7, at: 1, up: 1.3, eyes: 1.4 } as const;
const WARM: LakeClip = {
  shot: shotOf("58"),
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: 0, mood: "happy", gaze: "left" },
    ],
    pyranda: [{ from: 0, mood: "gentle" }],
    glacelle: [
      { from: 0, mood: "normal", gaze: "down" },
      { from: 0, mood: "surprised" },
      { from: 0, mood: "happy" },
    ],
  },
  moves(t, { who }, props) {
    const kind = overTheSandwich({}),
      dips =
        ease(t, BITE.dips, BITE.at) * (1 - ease(t, BITE.at + 0.05, BITE.up)),
      bitten = t >= BITE.at + 0.03,
      warm = ease(t, 1.8, 2.15),
      set = afterwards(props, ABOVE, CORNER.turn);
    return {
      who: [
        ...changed(
          who.filter(({ id }) => id !== "glacelle"),
          {
            voltkit: {
              arms: both(between(FRONT.up, FRONT.hangs, ease(t, 0.5, 1))),
              ...(t > 1.1 ? { mood: "happy", gaze: "left" } : {}),
              act: (s) => {
                // (After the still's own: awake now.)
                s.shut(1 - ease(t, 0.75, 1.05));
                alive(s, t, 1.9, 0.8);
              },
            },
            pyranda: {
              // (From the box to Glacelle, by way of us.)
              facing: t < 0.28 ? "right" : t < 0.4 ? "down" : "left",
              tail: swaying(TAILS.pleased, t, 5),
              act: (s) => {
                alive(s, t, 1.7, 0.8);
                s.shut(blinks(t, [0.35, 2.6], 0.18));
              },
            },
          },
        ),
        {
          ...kind,
          at: floating(
            {
              ...kind.at,
              x: kind.at.x + 0.05 * dips,
              up: kind.at.up - 0.24 * dips,
            },
            t,
          ),
          mood: t < BITE.eyes ? "normal" : warm > 0.9 ? "happy" : "surprised",
          gaze: t < BITE.eyes ? "down" : undefined,
          mouth: saying(
            lineIn(58, "ep4-glacelle-warm"),
            t,
            t > 0.86 && !bitten ? "open" : t < BITE.eyes ? "shut" : "small",
          ),
          before: [
            ...(bitten ? [holdsSandwich(props.sandwichBitten)] : []),
            heartLights(warm * (0.85 + 0.15 * Math.sin(t * 5))),
          ],
          act: (s) => {
            leansBack(s, -13 * dips);
            // (It chews.)
            s.p.head.y += 0.8 * bump(t, 1.16, 1.36);
            alive(s, t, 1.8, 0.6);
            s.shut(blinks(t, [0.45], 0.16));
          },
        },
      ],
      things: [
        ...set.things,
        ...(bitten ? [] : [sandwichAt(props.sandwich, BLOCK_WAS)]),
      ],
    };
  },
};

/** Up, both arms out, a word, and down again as if nothing had been. */
const STRETCH = { up: 0.8, out: 1.3, shuts: 3.4 } as const;
const STRETCHED = both({ upper: 84, fore: 90 }, { upper: 72, fore: 80 });
const SLEPT: LakeClip = {
  shot: shotOf("59"),
  faces: {
    mossloth: [
      { from: 0, mood: "normal" },
      { from: 0, mood: "happy" },
    ],
  },
  moves(t) {
    const up = ease(t, 0.1, STRETCH.up) * (1 - ease(t, 3.05, 3.6)),
      out = ease(t, 0.35, STRETCH.out) * (1 - ease(t, 2.9, 3.45)),
      rests = leaningSunk(1).arms!;
    return {
      who: [
        leaningSunk(1 - 0.55 * up, {
          mood: t < 1.35 || t > 3.3 ? "normal" : "happy",
          mouth: saying(lineIn(59, "ep4-mossloth-slept"), t, "shut"),
          before: [chalkOnMoss],
          arms: turning(rests, STRETCHED, out),
          act: (s) => {
            s.shut(1 - 0.7 * ease(t, 1.1, 1.4) * (1 - ease(t, 3.2, 3.4)));
            leansBack(s, mix(-7, 5, up));
            bows(s, mix(17, 0, up));
            alive(s, t, 1.1, 0.7);
          },
        }),
      ],
    };
  },
};
/** Nothing moves any more. */
const FREEZE: LakeClip = {
  shot: shotOf("60"),
  moves: (_, { who }) => ({ who }),
};

export const CHALK_CLIPS: readonly LakeClip[] = [NOBODY, UNDER_ITS_MITT];
export const GOOD_MORNING_CLIPS: readonly LakeClip[] = [
  ...[THE_DOOR, GOOD_MORNING, WARM, SLEPT, FREEZE],
];
