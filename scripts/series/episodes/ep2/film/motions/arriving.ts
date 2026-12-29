/** The cold open, and how they come in: shots 1 and 4 to 9. */
import { arm, both, FRONT, SIDE } from "../../../../engine/arm-poses";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, ease, mix } from "../../../../engine/time";
import { plowedUp } from "../../shots/toward-oven";
import type { Actor } from "../../cast/actors";
import { bows, tilts } from "../../cast/leaning";
import { floor, onBench } from "../../kitchen-map";
import { lampsOut } from "../../kitchen/evening";
import { overFlour } from "../../shots/over-flour";
import { nearer, type Motion } from "../motion";
import {
  armsThrough,
  evenly,
  shivers,
  since,
  trucked,
  walks,
  winksAt,
} from "../moves";

/** The box on a head that is never quite still. */
const ROCKS_EVERY = 1.9;
const rocks = (t: number) => Math.sin((t / ROCKS_EVERY) * Math.PI * 2);
const onItsHead = (tip: number): Actor["box"] => ({ onHead: true, tip });

/** The box shoots along the bench, Voltkit behind it: from x to x. */
const SHOOTS = { from: -1.55, to: -2.6, still: -2.05 } as const;
const shoots: Motion = {
  nears: 0.05,
  who({ t, lasts }) {
    const x = mix(SHOOTS.from, SHOOTS.to, t / lasts);
    return {
      voltkit: {
        at: onBench(x, 1),
        sways: { t, by: (then) => 7 * Math.sin(then * 21) },
        act(s) {
          s.move(0.5 * Math.sin(t * 39), 0.45 * Math.sin(t * 31));
          bows(s, 2.5 * Math.sin(t * 17));
        },
      },
    };
  },
  scene({ t, lasts }, still, ready) {
    const x = mix(SHOOTS.from, SHOOTS.to, t / lasts);
    return {
      // (The box gets away from us a little: the oven comes in. All of
      //  Voltkit is there from the first picture on: it is the cover.)
      lens: nearer(trucked(still.lens, (x - SHOOTS.still) * 0.94), 0.86),
      things: [plowedUp(ready, x, t)],
      covers: overFlour({ tracks: [x + 0.1, 1.4] }).covers(ready),
    };
  },
};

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

const LAMPS_GO = [0.3, 1] as const,
  /** It hears the first one tick. */
  LOOKS_BACK = 0.62;
const lampsGo: Motion = {
  who({ t, lasts }, still) {
    const on = (id: "voltkit" | "mossloth", end: number) => {
      const { x, y } = still(id).at,
        { along, act, legs, arms } = walks(
          id,
          {
            ...{ from: x + 0.4, to: x - 0.12, facing: "left" },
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
          ...{ start: -0.4, end: LOOKS_BACK - 0.05 },
        },
        t,
      ),
      turned = t >= LOOKS_BACK,
      drops = ease(t, 1.05, 1.35);
    return {
      voltkit: { ...on("voltkit", lasts + 0.4), box: onItsHead(4 * rocks(t)) },
      mossloth: on("mossloth", lasts + 0.6),
      pyranda: turned
        ? {
            act(s) {
              s.move(0, -2.2 * bump(t, LOOKS_BACK, LOOKS_BACK + 0.2));
              s.p.ears.rotation -= s.side * 0.25 * (drops - 0.6);
              s.squash(1 + 0.03 * drops, 1 - 0.04 * drops);
            },
          }
        : {
            ...{ anew: true, facing: "left", at: floor(stops.along, y) },
            ...{ legs: stops.legs, act: stops.act },
            arms: [arm("armL", SIDE.farHangs)],
          },
    };
  },
  scene: ({ t }) => ({
    evening: lampsOut(
      LAMPS_GO.reduce((gone, at) => gone + ease(t, at, at + 0.42), 0),
    ),
  }),
};

const takesTheTail: Motion = {
  who({ t }) {
    const takes = ease(t, 0, 0.2);
    return {
      voltkit: {
        box: onItsHead(2 + 2.5 * rocks(t)),
        act: (s) => s.move(0.8 * bump(t, 0.05, 0.35), 0),
      },
      pyranda: {
        act(s) {
          s.move(1.6 * (1 - takes), 0);
          bows(s, -2 * bump(t, 0.4, 2.4));
          shivers(s, t, 0.18);
        },
      },
    };
  },
};

/** So far Voltkit goes in that shot, in units, and we with it. */
const GO_ALONG = 0.95;
/** Before its first second and after its last, in seconds: they come walking
 *  and go on walking. */
const ROUND = 0.3;
/** Both walk, and we with them: the doors go by. Before "...or number eight?"
 *  Pyranda stops and turns to us; Voltkit walks on. */
const theTwo: Motion = {
  who(m, still) {
    const { t, lasts } = m,
      zero = m.says(1, 1),
      halts = zero - 0.2,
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
      },
      pyranda:
        t < halts
          ? {
              ...{ anew: true, facing: "left", at: floor(goes.along, 2.25) },
              ...{ gaze: undefined, mouth: "own", tail: TAILS.low },
              ...{ arms: [arm("armL", SIDE.farHangs)], turned: undefined },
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
    lens: trucked(
      still.lens,
      GO_ALONG * (1 - evenly(t, -ROUND, lasts + ROUND)),
    ),
  }),
  faces: { pyranda: [{ mood: "worried" }] },
};

/** It looks for an answer left, right and up; there is none. */
const LOOKS = [0.4, 0.72, 1.05] as const;
const noAnswer: Motion = {
  nears: 0.07,
  who(m) {
    const { t } = m,
      said = m.lines[0].at + 0.5;
    return {
      voltkit: {
        gaze: since<Actor["gaze"]>(
          [
            [-1, undefined],
            [LOOKS[0], "left"],
            [LOOKS[1], "right"],
            [LOOKS[2], "up"],
            [said, undefined],
          ],
          t,
        ),
        box: onItsHead(-3 + 2.2 * rocks(t)),
        act(s) {
          s.shut(winksAt(t, [...LOOKS, said]));
          s.move(0, 1.4 * bump(t, 0, 0.2));
          tilts(s, 3 * ease(t, m.lasts - 0.4, m.lasts - 0.2));
        },
      },
    };
  },
  faces: {
    voltkit: (["left", "right", "up", undefined] as const).map((gaze) => ({
      ...{ mood: "surprised", gaze },
    })),
  },
};

export const ARRIVING: Readonly<Record<number, Motion>> = {
  ...{ 1: shoots, 4: tiptoes, 5: explains, 6: lampsGo },
  ...{ 7: takesTheTail, 8: theTwo, 9: noAnswer },
};
