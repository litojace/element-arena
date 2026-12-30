/** How they come in: shots 4 to 9. */
import { arm, both, FRONT, SIDE } from "../../../../engine/arm-poses";
import { ANKLE_FLAT, HIPS, type LegPose } from "../../../../engine/legs";
import { tailBetween, tailThrough } from "../../../../engine/tail-moves";
import { tailOf, TAILS } from "../../../../engine/tail-poses";
import { bump, ease } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { bows, tilts } from "../../cast/leaning";
import { HAS_THE_TAIL } from "../../cast/pyranda-poses";
import { floor } from "../../kitchen-map";
import { lampsOut } from "../../kitchen/evening";
import { theShot } from "../../plan/timed";
import { HELD_APART, HELD_TAIL } from "../../shots/linked";
import { linesIn } from "../lines";
import { momentAt } from "../moment";
import { nearer, type Motion } from "../motion";
import {
  armsThrough,
  evenly,
  wavers,
  since,
  trucked,
  walks,
  shutFrom,
} from "../moves";

/** The box on a head that is never quite still. */
const ROCKS_EVERY = 1.9;
const rocks = (t: number) => Math.sin((t / ROCKS_EVERY) * Math.PI * 2);
const onItsHead = (tip: number): Actor["box"] => ({ onHead: true, tip });

const TIPTOES = {
  far: 0.62,
  y: { voltkit: 2.2, pyranda: 2.25, mossloth: 2.2 },
};
const tiptoes: Motion = {
  who({ t, lasts }, still) {
    const on = (id: "voltkit" | "pyranda" | "mossloth", late: number) => {
      const { x } = still(id).at,
        { along, act, legs, arms } = walks(
          id,
          {
            ...{ from: x + TIPTOES.far, to: x - 0.1, facing: "left" },
            ...{ start: late - 0.3, end: lasts + 0.4 + late },
            pace: id === "mossloth" ? "walk" : "tiptoe",
          },
          t,
        );
      return { at: floor(along, TIPTOES.y[id]), act, legs, arms };
    };
    const { arms: _, ...pyranda } = on("pyranda", 0.12);
    return {
      voltkit: { ...on("voltkit", 0), box: onItsHead(4 * rocks(t)) },
      pyranda,
      mossloth: on("mossloth", 0.3),
    };
  },
};

const HOW = both(FRONT.hip, FRONT.up);
/** One arm sweeps out over the kitchen; then it counts, points and is done. */
const explains: Motion = {
  who(m) {
    const { t } = m,
      way = rocks(t - 0.16);
    return {
      pyranda: { mouth: "own" },
      voltkit: {
        box: onItsHead(6 * rocks(t)),
        arms: armsThrough(
          [
            { at: -1, arms: both(FRONT.hip, FRONT.hangs) },
            { at: 0.02, arms: both(FRONT.hip, FRONT.out), over: 0.3 },
            { at: m.says(1) - 0.1, arms: HOW },
            { at: m.says(1) + 0.3, arms: both(FRONT.hip, FRONT.offers) },
            { at: m.says(1) + 0.55, arms: HOW },
            { at: m.says(2), arms: both(FRONT.hip, FRONT.out) },
            { at: m.says(3) - 0.08, arms: both(FRONT.up), over: 0.18 },
          ],
          t,
        ),
        act(s) {
          s.move(1.4 * way, 0);
          s.spin(0.035 * way);
          tilts(s, -4 * way);
          s.move(0, -2.4 * bump(t, m.says(3), m.says(3) + 0.3));
        },
      },
    };
  },
};

const LAMPS_GO = [0.3, 1.1] as const,
  /** It hears the first one tick, and looks back. */
  LOOKS_BACK = 0.86,
  /** Round by the front, its eyes shut from one side to the other; its tail and
   *  its bag come after. */
  TURNS = { front: LOOKS_BACK - 0.12, side: LOOKS_BACK, after: 0.34 } as const;
const shutInTurn = (t: number) => shutFrom(t, TURNS.front, TURNS.side);
const lampsGo: Motion = {
  who({ t, lasts }, still) {
    const on = (id: "voltkit" | "mossloth", end: number) => {
      const { x, y } = still(id).at,
        { along, act, legs, arms } = walks(
          id,
          {
            ...{ from: x + 0.32, to: x - 0.12, facing: "left" },
            ...{ start: -0.3, end },
          },
          t,
        );
      return { at: floor(along, y), act, legs, arms };
    };
    const { x, y } = still("pyranda").at,
      stops = walks(
        "pyranda",
        {
          ...{ from: x + 0.35, to: x, facing: "left" },
          ...{ start: -0.4, end: TURNS.front },
        },
        t,
      ),
      turned = t >= TURNS.side,
      settles = ease(t, TURNS.side, TURNS.side + TURNS.after),
      drops = ease(t, 0.9, 1.2);
    return {
      voltkit: { ...on("voltkit", lasts + 0.4), box: onItsHead(4 * rocks(t)) },
      mossloth: on("mossloth", lasts + 0.6),
      pyranda: turned
        ? {
            // (No other blink right after that one.)
            stares: true,
            tail: tailThrough(
              [
                { at: -1, pose: TAILS.streams },
                { at: TURNS.side, pose: TAILS.low, over: TURNS.after },
              ],
              t,
            ),
            bagCloser: -2.4 * (1 - settles),
            act(s) {
              s.shut(shutInTurn(t));
              s.move(0, -2.2 * bump(t, LOOKS_BACK, LOOKS_BACK + 0.2));
              s.p.ears.rotation -= s.side * 0.25 * (drops - 0.6);
              s.squash(1 + 0.03 * drops, 1 - 0.04 * drops);
            },
          }
        : t >= TURNS.front
          ? {
              ...{ anew: true, facing: "down" },
              arms: [arm("armR", FRONT.hangs)],
              act: (s) => s.shut(shutInTurn(t)),
            }
          : {
              ...{ anew: true, facing: "left", at: floor(stops.along, y) },
              legs: stops.legs,
              arms: [arm("armL", SIDE.farHangs)],
              act(s) {
                stops.act(s);
                s.shut(shutInTurn(t));
              },
            },
    };
  },
  scene: ({ t }) => ({
    evening: lampsOut(
      LAMPS_GO.reduce((gone, at) => gone + ease(t, at, at + 0.45), 0),
    ),
  }),
};

/** Pyranda's head comes round from the dark lamp. */
const COMES_BACK = { side: 0.12, front: 0.22 } as const;
const shutComingBack = (t: number) =>
  shutFrom(t, COMES_BACK.side, COMES_BACK.front);
const takesTheTail: Motion = {
  who({ t }) {
    const takes = ease(t, 0, 0.3);
    if (t < COMES_BACK.front)
      return {
        voltkit: { box: onItsHead(2 + 2.5 * rocks(t)) },
        pyranda: {
          facing: t < COMES_BACK.side ? "right" : "down",
          ...{ anew: true, mouth: "small" },
          // (Its other paw is on the bag.)
          arms: [
            t < COMES_BACK.side
              ? arm("armL", SIDE.farHangs)
              : arm("armR", FRONT.hangs),
          ],
          ...{ bagCloser: undefined, bagLower: undefined },
          act: (s) => s.shut(shutComingBack(t)),
        },
      };
    return {
      voltkit: {
        box: onItsHead(2 + 2.5 * rocks(t)),
        act: (s) => s.move(0.8 * bump(t, 0.05, 0.35), 0),
      },
      pyranda: {
        act(s) {
          s.shut(shutComingBack(t));
          s.move(1.6 * (1 - takes), 0);
          bows(s, -2 * bump(t, 0.4, 2.4));
          wavers(s, t, 0.18);
        },
      },
    };
  },
};

/** So far Voltkit goes in that shot, in units, and we with it. */
const GO_ALONG = 0.6;
/** Before its first second and after its last, in seconds: they come walking
 *  and go on walking. */
const ROUND = 0.3;
/** Both walk, and we with them: the doors go by. Before "...or number eight?"
 *  Pyranda stops and turns to us; Voltkit walks on. */
/** In the pause between the two lines. */
const STOPS_DEAD = 1.4;
/** Until then it has Voltkit by the tail, which slips out and swings to rest. */
const SLIPS_OUT = { from: STOPS_DEAD - 0.06, over: 0.3 } as const;
const parts = (t: number) => ease(t, STOPS_DEAD - 0.2, STOPS_DEAD + 2.2);
const theTwo: Motion = {
  who(m, still) {
    const { t, lasts } = m,
      zero = m.says(1, 1),
      halts = STOPS_DEAD,
      // (Side by side they are as quick as each other.)
      pace = GO_ALONG / (lasts + 2 * ROUND),
      stands = still("pyranda").at.x,
      strolls = walks(
        "voltkit",
        {
          ...{ from: still("voltkit").at.x + GO_ALONG, facing: "left" },
          ...{
            to: still("voltkit").at.x,
            start: -ROUND,
            end: lasts + ROUND,
          },
        },
        t,
      ),
      goes = walks(
        "pyranda",
        {
          ...{ from: stands + pace * (halts + ROUND), facing: "left" },
          ...{ to: stands, start: -ROUND, end: halts },
        },
        t,
      );
    return {
      voltkit: {
        ...{ at: floor(strolls.along, 2.2), legs: strolls.legs },
        ...{ act: strolls.act, box: onItsHead(-5 + 3 * rocks(t)) },
        tail: tailBetween(
          HELD_TAIL,
          tailOf("voltkit", "rests"),
          ease(t, SLIPS_OUT.from, SLIPS_OUT.from + SLIPS_OUT.over),
        ),
      },
      pyranda:
        t < halts
          ? {
              ...{ anew: true, facing: "left", ...HAS_THE_TAIL },
              // (Drawn along by it: no nearer and no further.)
              at: floor(strolls.along + HELD_APART, 2.25),
              ...{ gaze: undefined, mouth: "own", tail: TAILS.low },
              turned: undefined,
              ...{ legs: goes.legs, act: goes.act },
            }
          : {
              act(s) {
                s.move(0, -2 * bump(t, halts, halts + 0.2));
                tilts(s, 4 * ease(t, zero - 0.1, zero + 0.25));
              },
            },
    };
  },
  scene: ({ t, lasts }, still) => ({
    // (Back a little as they part: both stay whole.)
    lens: nearer(
      trucked(
        still.lens,
        GO_ALONG * (1 - evenly(t, -ROUND, lasts + ROUND)) + 0.1 * parts(t),
      ),
      0.96 - 0.09 * parts(t),
    ),
  }),
  nears: 0,
  faces: { pyranda: [{ mood: "worried" }] },
};

/** It has no answer: one foot stays in the air, the stars in its eyes go out
 *  while they look left, right and up, and three dots come over its head. With
 *  its "Yes" the foot comes down and the stars are back. */
const LOST = {
  looks: [0.2, 0.5, 0.8],
  stars: { at: 0.2, over: 0.2 },
  dots: [0.3, 0.5, 0.7],
} as const;
const YES = momentAt(theShot(9), linesIn(theShot(9)), 0).says();
/** Episode 1's three dots, over the box. */
const DOTS = { x: 508, y: 452, apart: 64, size: 180, edge: 18 } as const;
/** Its right foot off the ground, `k` of the way. */
const oneFootUp = (k: number): readonly LegPose[] => [
  {
    ...{ leg: "legL", hip: { x: -5.9, y: HIPS.up }, toes: 0, knee: 1 },
    foot: { x: -5.9, y: ANKLE_FLAT },
  },
  {
    ...{ leg: "legR", hip: { x: 5.9, y: HIPS.up }, toes: 0, knee: -1 },
    foot: { x: 5.9 + 3 * k, y: ANKLE_FLAT - 4.6 * k },
  },
];
const noAnswer: Motion = {
  nears: 0.07,
  who({ t }) {
    const steps = ease(t, YES - 0.04, YES + 0.12),
      back = ease(t, YES, YES + 0.15);
    return {
      voltkit: {
        mood: t < YES ? "listening" : "normal",
        gaze: since<Actor["gaze"]>(
          [
            [-1, undefined],
            [LOST.looks[0], "left"],
            [LOST.looks[1], "right"],
            [LOST.looks[2], "up"],
            [YES, undefined],
          ],
          t,
        ),
        plain:
          ease(t, LOST.stars.at, LOST.stars.at + LOST.stars.over) * (1 - back),
        // (Lost, but wide awake.)
        ...{ stares: true, mouth: t < YES ? "flat" : "own" },
        ...(steps < 1 ? { legs: oneFootUp(1 - steps) } : {}),
        box: onItsHead(-3 + 2.2 * rocks(t)),
        act(s) {
          const lands = bump(t, YES + 0.08, YES + 0.3);
          s.squash(1 + 0.04 * lands, 1 - 0.05 * lands);
          tilts(s, -3 * (1 - steps) + 4 * back);
        },
      },
    };
  },
  words: LOST.dots.map((from, i) => ({
    ...{ text: ".", from, to: YES, y: DOTS.y },
    sound: {
      ...{ x: DOTS.x + (i - 1) * DOTS.apart, tilt: 0 },
      ...{ size: DOTS.size, edge: DOTS.edge },
    },
  })),
  faces: {
    voltkit: [
      { mood: "normal", plain: true },
      ...(["left", "right", "up", undefined] as const).map((gaze) => ({
        ...({ mood: "listening", gaze, plain: true } as const),
      })),
    ],
  },
};

export const ARRIVING: Readonly<Record<number, Motion>> = {
  ...{ 4: tiptoes, 5: explains, 6: lampsGo },
  ...{ 7: takesTheTail, 8: theTwo, 9: noAnswer },
};
