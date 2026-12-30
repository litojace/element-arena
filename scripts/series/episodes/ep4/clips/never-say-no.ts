/** Shots 37 to 43: three pulls, one breath, "NO!", and two who sit back to
 *  back. */
import { alive, blinks } from "../../../engine/acting";
import { both } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { swaying, TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, startle, unsure } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import { changed } from "../../ep3/clips/changed";
import type { Actor } from "../../ep3/cast/roof-actors";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { NIGHT } from "../lake/hours";
import { curtainLight } from "../props/ember-curtain";
import { paintFrostBreath } from "../props/frost";
import { REEDS_IN, reedsOnIce } from "../props/race-finds";
import { frostOn, FROST_LEFT } from "../shots/box-stands";
import { glacelle } from "../shots/last-door";
import {
  BACK_TO_BACK,
  FIRE,
  G,
  HANGS,
  LET_GO,
  LOW,
  LOW_FIRE,
  milkLaid,
  P,
  PUSHES_OFF,
  reaches,
  ropeTo,
  STANDS,
  stands,
} from "../shots/never-say-no";
import { MIDDLE } from "../shots/stopped-trying";
import { walks } from "../shots/walking";
import { shotOf, type LakeClip } from "./clip";
import { floating } from "./floats";
import { legsBetween } from "./legs-between";
import { lineIn, saying } from "./lines";
import { onWay, runAlong } from "./on-its-way";

const breathes =
  (t: number): Actor["act"] =>
  (s) =>
    alive(s, t, 1.1, 0.7);

/** Both feet on the sleeper's belly, and three times all it has. */
const PULLS = [0.5, 1.1, 1.6] as const,
  FEET_ON = 0.2;
const pulled = (t: number) =>
  Math.max(...PULLS.map((at) => bump(t, at - 0.06, at + 0.42)));
const THREE_PULLS: LakeClip = {
  shot: shotOf("37"),
  faces: { voltkit: [{ from: 0, mood: "determined" }] },
  moves(t, { who }) {
    const on = ease(t, 0, FEET_ON),
      hard = pulled(t),
      away = 0.07 * (1 - on) + 0.045 * hard;
    return {
      who: [
        {
          ...who[0],
          act: (s) => {
            who[0].act?.(s);
            alive(s, t, 1.1, 0.7);
            leansBack(s, -1.8 * hard);
          },
        },
        {
          ...who[1],
          at: { ...who[1].at, x: HANGS.x + away },
          tilt: mix(30, HANGS.tilt + 5 * hard, on),
          legs: legsBetween(walks("voltkit", 0.5, "left").legs, PUSHES_OFF, on),
          mouth: hard > 0.25 ? "forced" : "strained",
          act: (s) => {
            bows(s, 6 + 7 * hard);
            s.shut(0.5 * hard);
          },
        },
      ],
      things: [ropeTo(100 * away), frostOn(STANDS, FROST_LEFT)],
    };
  },
};

/** One more flower than the door's frost has left. */
const FLOWERS = 0.34;
const BREATHES_OUT: LakeClip = {
  shot: shotOf("38"),
  moves(t, { who }) {
    const [sleeper, voltkit, kind] = who,
      here = floating(kind.at, t),
      draws = ease(t, 0, 0.18) * (1 - ease(t, 0.18, 0.34)),
      out = ease(t, 0.2, 0.7) * (1 - ease(t, 1.05, 1.5)),
      laid = ease(t, 0.35, 1.2);
    const cone: Thing = (lens) => [
      upright(lens, paintFrostBreath([30, 22], Math.max(out, 0.04)), {
        at: { x: kind.at.x + 0.28, y: MIDDLE.y + 0.1, up: here.up + 0.4 },
        ...{ layer: 6, spared: { share: 1, by: [0.74, 0.88, 1.12] } },
      }),
    ];
    return {
      who: [
        ...changed([sleeper, voltkit], { mossloth: { act: breathes(t) } }),
        {
          ...kind,
          at: here,
          says: t < 0.18 || t > 1.4 ? undefined : "round",
          mouth: "small",
          act: (s) => leansBack(s, -6 + 13 * draws + 6 * ease(t, 1.3, 1.7)),
        },
      ],
      things: [
        ...[
          ropeTo(),
          frostOn(STANDS, mix(FROST_LEFT, FLOWERS, ease(t, 1.3, 1.9))),
        ],
        ...(laid > 0.03 ? [milkLaid(laid)] : []),
        ...(out > 0.03 ? [cone] : []),
      ],
    };
  },
};

/** Between them it comes, and turns round with the fire before it: that sends
 *  Glacelle back, and everything stops. */
const COMES = { from: 23.3, y: -0.55, there: 0.42, turns: 0.46 } as const,
  IN = runAlong({ from: COMES.from, to: P.x + 0.4 }),
  WHERE_IT_BREATHED = { x: MIDDLE.x - 1.02, y: MIDDLE.y + 0.05, up: 0.16 };
const curtainHigh = (t: number) =>
  0.78 * ease(t, 0.12, 0.6) - (0.78 - LOW_FIRE) * ease(t, 1.9, 2.55);
const NO: LakeClip = {
  shot: shotOf("39"),
  faces: {
    pyranda: [{ from: 0, mood: "worried" }],
    glacelle: [
      { from: 0, mood: "normal" },
      { from: 0, mood: "surprised" },
    ],
  },
  moves(t, { who }, { emberCurtain }) {
    const [sleeper, voltkit] = who,
      runs = clamp(t / COMES.there),
      x = mix(COMES.from, P.x, 1 - (1 - runs) ** 1.4),
      turned = t >= COMES.turns,
      back = 1 - (1 - clamp((t - 0.14) / 0.62)) ** 2,
      high = curtainHigh(t);
    const pyranda: Actor = turned
      ? reaches({
          mood: "worried",
          mouth: saying(lineIn(39, "ep4-pyranda-no"), t, "strained"),
          act: (s) => {
            leansBack(s, -7 * bump(t, 0.6, 1.5));
            // (Its knees are not as sure as its voice.)
            s.p.body.y += 0.5 * unsure(t * 2, 3) * ease(t, 1.5, 1.9);
          },
        })
      : {
          ...reaches({ mood: "worried", mouth: "open" }),
          ...onWay("pyranda", IN, x),
          at: { x, y: mix(COMES.y, P.y, ease(t, 0.2, COMES.there)), up: 0 },
          tail: TAILS.streams,
          act: (s) => leansBack(s, -12),
        };
    return {
      who: [
        ...changed([sleeper, voltkit], {
          mossloth: { act: breathes(t) },
          voltkit: {
            mouth: t > 0.8 ? "small" : "open",
            act: (s) => bows(s, 5 * startle(t, 0.74)),
          },
        }),
        pyranda,
        glacelle({
          ...{ facing: "right", mood: t > 0.2 ? "surprised" : "normal" },
          at: floating(
            {
              x: mix(WHERE_IT_BREATHED.x, G.x, back),
              ...{ y: MIDDLE.y, up: G.up + 0.12 * bump(t, 0.14, 0.8) },
            },
            t,
          ),
          mouth: t > 0.2 ? "agape" : "small",
          act: (s) => leansBack(s, 15 * bump(t, 0.12, 0.9)),
        }),
      ],
      things: [
        ...[ropeTo(), milkLaid(1), frostOn(STANDS, FLOWERS)],
        emberCurtain(FIRE, { high, t }),
      ],
      lights: [curtainLight(FIRE, high / 0.78, t)],
    };
  },
};

/** The rope goes; it stands there with empty mitts. */
const LETS_GO = { at: 0.1, up: 0.46 } as const;
const NEVER: LakeClip = {
  shot: shotOf("40"),
  faces: { voltkit: [{ from: 0, mood: "normal" }] },
  moves(t, { who }) {
    const [stands] = who,
      up = ease(t, LETS_GO.at, LETS_GO.up),
      falls = clamp((t - LETS_GO.at) / 0.24);
    return {
      who: [
        {
          ...stands,
          says: undefined,
          at: {
            ...{ x: mix(HANGS.x, LET_GO.x, up), y: LET_GO.y },
            up: HANGS.up * (1 - up),
          },
          tilt: HANGS.tilt * (1 - up),
          legs: legsBetween(PUSHES_OFF, walks("voltkit", 0.5, "left").legs, up),
          arms: both(
            between({ upper: 66, fore: 90 }, { upper: 8, fore: 20 }, up),
            between({ upper: 60, fore: 90 }, { upper: -8, fore: 26 }, up),
          ),
          mouth: saying(lineIn(40, "ep4-voltkit-never-no"), t, "small"),
          act: (s) => {
            alive(s, t, 2, 0.7);
            s.shut(blinks(t, [0.95, 2.1], 0.2));
          },
        },
      ],
      things: [ropeTo(60 * (1 - falls) - 4, 26 * falls ** 2)],
      lights: [curtainLight(FIRE, LOW_FIRE * 2, t)],
    };
  },
};

/** "Sick" is where its mitts go down to its belly. */
const SICK = { from: 2.05, to: 2.55 } as const;
const FEELS_SICK: LakeClip = {
  shot: shotOf("41"),
  faces: {
    pyranda: [
      { from: 0, mood: "worried" },
      { from: 0, mood: "worried", gaze: "down" },
    ],
  },
  moves(t, { who }, { emberCurtain }) {
    const [small] = who,
      held = ease(t, SICK.from, SICK.to),
      turned = t >= 0.12,
      { box, things } = stands();
    return {
      box,
      who: [
        {
          ...small,
          ...{ says: undefined, facing: turned ? "right" : "left" },
          tail: turned ? TAILS.low : TAILS.stiff,
          arms: both(
            between({ upper: 40, fore: 62 }, { upper: 20, fore: 96 }, held),
            between({ upper: 26, fore: 54 }, { upper: 12, fore: 100 }, held),
          ),
          gaze: t > SICK.to ? "down" : undefined,
          mouth: saying(lineIn(41, "ep4-pyranda-sick"), t, "shut", "worried"),
          act: (s) => {
            bows(s, mix(1, 8, ease(t, 1.2, SICK.to)));
            alive(s, t, 2.3, 0.9);
            s.shut(blinks(t, [0.14, 1.35], 0.18));
          },
        },
      ],
      things: [...things, emberCurtain(FIRE, { high: LOW_FIRE, t })],
      lights: [curtainLight(FIRE, 0.55, t)],
    };
  },
};

/** It looks, goes over, and sits down there; the fog lifts behind them. */
const JOINS = {
    ...{ goes: 0.3, there: 1.12, sits: 1.2, down: 1.6 },
    ...{ reeds: 1.32, out: 1.52, lie: 1.76 },
  } as const,
  // (On our side of the box, the sleeper and Pyranda.)
  PASSES = { from: LET_GO.x, y: -0.5 } as const,
  OVER = runAlong({ from: PASSES.from, to: BACK_TO_BACK.x });
const REEDS = { ...P, x: P.x - 0.78, y: P.y + 0.15 } as const;
const BOTH_SIT: LakeClip = {
  shot: shotOf("42"),
  turns: { from: NIGHT, k: (t) => ease(t, 1.2, 3) },
  faces: { voltkit: [{ from: 0, mood: "normal" }] },
  moves(t, { who }, { emberCurtain }) {
    const [sleeper, pyranda, sat] = who,
      k = clamp((t - JOINS.goes) / (JOINS.there - JOINS.goes)),
      way = ease(k, 0, 1),
      x = mix(PASSES.from, BACK_TO_BACK.x, way),
      sits = ease(t, JOINS.sits, JOINS.down),
      out = ease(t, JOINS.reeds, JOINS.out),
      lie = clamp((t - JOINS.out) / (JOINS.lie - JOINS.out)),
      set = stands(LOW),
      dies = LOW_FIRE * (1 - ease(t, 0, 0.7));
    const voltkit: Actor = {
      ...{ ...sat, sits, says: undefined },
      at: {
        x,
        y: mix(
          LET_GO.y,
          mix(PASSES.y, BACK_TO_BACK.y, ease(k, 0.75, 1)),
          ease(k, 0, 0.2),
        ),
        up: 0,
      },
      ...(k > 0 && k < 1 ? onWay("voltkit", OVER, x) : {}),
      ...(k <= 0 ? { legs: walks("voltkit", 0.5, "left").legs } : {}),
      tail:
        k < 1
          ? TAILS.streams
          : swaying(
              {
                bends: (sat.tail?.bends ?? []).map((it, i) =>
                  mix(TAILS.low.bends[i], it, sits),
                ),
              },
              t,
              4,
            ),
      before: t < JOINS.out ? REEDS_IN.left : [],
      ...(k >= 1
        ? {
            arms: both(
              between(
                { upper: 14, fore: 52 },
                { upper: 150, fore: 165 },
                out * (1 - lie),
              ),
              between(
                { upper: 22, fore: 60 },
                { upper: 142, fore: 160 },
                out * (1 - lie),
              ),
            ),
          }
        : {}),
      mouth: saying(lineIn(42, "ep4-voltkit-fastest"), t, "small"),
      act: (s) => {
        if (k > 0 && k < 1) leansBack(s, -9);
        alive(s, t, 1.9, 0.7);
        s.shut(blinks(t, [1.24, 3.2], 0.2));
      },
    };
    return {
      box: set.box,
      who: [
        ...changed([sleeper, pyranda], {
          mossloth: { act: breathes(t) },
          pyranda: {
            act: (s) => {
              alive(s, t, 2, 0.8);
              bows(s, 5 * (1 - ease(t, 2.2, 3)));
              s.shut(blinks(t, [2.1], 0.24));
            },
          },
        }),
        voltkit,
      ],
      things: [
        ...set.things,
        emberCurtain(FIRE, { high: dies, t }),
        ...(t >= JOINS.out
          ? [reedsOnIce({ ...REEDS, up: 0.62 * (1 - lie ** 2) })]
          : []),
      ],
      lights: dies > 0.01 ? [curtainLight(FIRE, dies * 1.8, t)] : [],
    };
  },
};

const WRONG_WAY: LakeClip = {
  shot: shotOf("43"),
  moves: (t, { who }) => ({
    who: changed(who, {
      glacelle: {
        at: floating(who[0].at, t),
        mouth: saying(lineIn(43, "ep4-glacelle-wrong-direction"), t, "shut"),
        act: (s) => {
          // One fin back to where they came from.
          const points = ease(t, 0.36, 0.66) * (1 - ease(t, 1.9, 2.3));
          s.p.wings.rotation += 0.5 * points * s.side;
          leansBack(s, -5 + 9 * points);
          s.shut(blinks(t, [0.2, 2.2], 0.2));
        },
      },
    }),
  }),
};

export const NEVER_SAY_NO_CLIPS: readonly LakeClip[] = [
  ...[THREE_PULLS, BREATHES_OUT, NO, NEVER, FEELS_SICK, BOTH_SIT, WRONG_WAY],
];
