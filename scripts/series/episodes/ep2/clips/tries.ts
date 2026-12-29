/**
 * What has to be seen moving before the shots are built on it: the box that
 * rocks on a head with no paw on it, a tail behind a run and a stop, the flour
 * that bursts, and the lamps that go out one by one into the dark.
 */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, strides } from "../../../engine/arm-poses";
import { gaitAt, runOver } from "../../../engine/gait";
import { between } from "../../../engine/skeleton";
import { movedTail } from "../../../engine/tail-moves";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { RIG_TALL } from "../../../engine/studio";
import { EARS_OUT } from "../../../props/box-on-head";
import type { Actor } from "../cast/actors";
import { bows, leansBack, tilts } from "../cast/leaning";
import { BENCH, BOX_LAST, LAMPS, MOSSLOTH, SACK } from "../kitchen-map";
import { ALL_LIT, type Evening } from "../kitchen/evening";
import { drawFlourFalling } from "../kitchen/flour-burst";
import type { Clip } from "./clip";
import { alongBench, fromFront } from "./lenses";

const floor = (x: number, y: number) => ({ x, y, up: 0 });
const VOLT = tailOf("voltkit", "rests"),
  PYRA = tailOf("pyranda", "rests");

/** The box rocks; Voltkit steps under it, a paw up on the side it goes to. */
const ROCKS = { every: 1.9, tip: 6.5 } as const;
const balances: Clip = {
  seconds: 5,
  cast: ["voltkit", "pyranda"],
  faces: {
    voltkit: [{ from: 0, mood: "happy" }],
    pyranda: [{ from: 0, mood: "worried" }],
  },
  shows(t) {
    const way = (then: number) =>
        Math.sin((then / ROCKS.every) * Math.PI * 2) *
        mix(0.7, 1, bump(then, 1, 4)),
      // It feels the box go, and gives a moment after.
      gives = way(t - 0.16),
      up = (k: number) => between(FRONT.hip, FRONT.up, ease(k, -0.5, 0.9));
    const voltkit: Actor = {
      ...{ id: "voltkit", facing: "down", at: floor(1, 2.1) },
      ...{ mood: "happy", mouth: "own", turned: { ears: EARS_OUT } },
      box: { onHead: true, tip: ROCKS.tip * way(t) },
      arms: both(up(-gives), up(gives)),
      tail: movedTail([{ at: -1, pose: VOLT }], t, {
        sway: (then) => -9 * way(then - 0.16),
      }),
      act(s) {
        alive(s, t, 2, 0.6);
        s.move(1.6 * gives, 0);
        s.spin(0.045 * gives);
        tilts(s, -4.5 * gives);
        s.squash(1 + 0.012 * Math.abs(gives), 1 - 0.015 * Math.abs(gives));
      },
    };
    const pyranda: Actor = {
      ...{ id: "pyranda", facing: "left", at: floor(1.95, 2.3) },
      ...{ mood: "worried", mouth: "own" },
      tail: movedTail([{ at: -1, pose: PYRA }], t, {
        sway: (then) => 6 * Math.sin(then * 1.7),
      }),
      act(s) {
        alive(s, t + 0.7, 2.2, 1);
        bows(s, -6 + 2 * way(t - 0.3));
      },
    };
    return {
      lens: fromFront(floor(1.4, 2.1), {
        ...{ focal: 4700, on: { x: 540, y: 1330 } },
      }),
      ...{ ovenOpen: true, evening: ALL_LIT, actors: [voltkit, pyranda] },
    };
  },
};

/** At full speed, then short steps until both stand. */
const RUN = { speed: 1.55, slows: 1.5, stands: 2.35 } as const;
const covered = (t: number) => {
  const { speed, slows, stands } = RUN,
    brakes = clamp(t, slows, stands) - slows,
    long = stands - slows;
  return speed * (Math.min(t, slows) + brakes - brakes ** 2 / (2 * long));
};
const WHOLE_RUN = covered(RUN.stands);
const runs: Clip = {
  seconds: 4,
  cast: ["voltkit", "cindrake"],
  faces: {
    voltkit: [
      { from: 0, mood: "determined" },
      { from: RUN.stands, mood: "surprised" },
    ],
    cindrake: [
      { from: 0, mood: "determined" },
      { from: RUN.stands, mood: "surprised" },
    ],
  },
  shows(t) {
    const run = (
      id: "voltkit" | "cindrake",
      from: number,
      y: number,
      late: number,
    ): Actor => {
      const own = Math.max(0, t - late),
        x = from - covered(own),
        size = 1 / RIG_TALL,
        way = runOver({ from, to: from - WHOLE_RUN, size, stops: true }),
        gait = gaitAt(way, { x, y: 0, size }, "left"),
        goes = 1 - ease(own, RUN.slows, RUN.stands),
        stops = bump(own, RUN.slows + 0.1, RUN.stands + 0.35);
      return {
        ...{ id, facing: "left", at: floor(x, y), legs: gait.legs },
        ...{ mood: goes > 0 ? "determined" : "surprised", mouth: "own" },
        arms: strides(id, gait.swing * goes),
        tail: movedTail(
          [
            { at: -1, pose: TAILS.streams },
            {
              at: late + RUN.slows + 0.25,
              pose: tailOf(id, "rests"),
              ...{ over: 0.6, whips: 15 },
            },
          ],
          t,
          {
            sway: (then) =>
              (then - late < RUN.stands ? 5 : 0) * Math.sin(then * 15),
          },
        ),
        act(s) {
          s.move(0, -gait.rise);
          leansBack(s, -11 * goes + 9 * stops);
          bows(s, -7 * goes + 5 * stops);
          s.squash(1 + 0.05 * stops, 1 - 0.05 * stops);
        },
      };
    };
    const actors = [run("cindrake", 4.6, 2.6, 0), run("voltkit", 5.5, 2.2, 0)];
    return {
      lens: fromFront(floor(mix(actors[0].at.x, actors[1].at.x, 0.5), 2.4), {
        focal: 4300,
        on: { x: 540, y: 1300 },
      }),
      ...{ ovenOpen: true, evening: ALL_LIT, actors },
    };
  },
};

/** The bang, and the cut while all is white. */
const BANG = 0.7,
  TO_VOLTKIT = BANG + 0.75;
const bursts: Clip = {
  seconds: 5,
  cast: ["voltkit", "cindrake"],
  faces: {
    cindrake: [{ from: 0, mood: "surprised" }],
    voltkit: [{ from: 0, mood: "normal" }],
  },
  cuts: [TO_VOLTKIT],
  shows(t) {
    const evening = ALL_LIT,
      ducks = ease(t, 0.25, 0.5);
    if (t < TO_VOLTKIT)
      return {
        lens: fromFront(
          { x: -0.45, y: 1.2, up: BENCH.tall },
          { focal: 4300, on: { x: 560, y: 1300 } },
        ),
        ...{ ovenOpen: true, evening },
        actors: [
          {
            ...{ id: "cindrake", facing: "down", mood: "surprised" },
            at: { x: 0.15, y: BENCH.lane, up: BENCH.tall },
            mouth: "eek",
            flame: 1 - 0.45 * ducks,
            arms: both(FRONT.belly),
            tail: movedTail(
              [
                { at: -1, pose: tailOf("cindrake", "rests") },
                { at: 0.25, pose: TAILS.low, over: 0.25 },
              ],
              t,
            ),
            act(s) {
              s.squash(1 + 0.12 * ducks, 1 - 0.2 * ducks);
              s.p.head.y += 5 * ducks;
            },
          },
        ],
      };
    const own = t - TO_VOLTKIT;
    return {
      lens: fromFront(floor(1.75, 2.1), {
        ...{ focal: 5600, on: { x: 540, y: 1360 } },
      }),
      ...{ ovenOpen: true, evening },
      actors: [
        {
          ...{ id: "voltkit", facing: "down", at: floor(1.75, 2.1) },
          ...{ mood: "normal", mouth: "own", floured: 1 },
          arms: both(FRONT.hangs),
          tail: movedTail([{ at: TO_VOLTKIT - 1, pose: VOLT }], t, {
            sway: (then) => 6 * Math.sin(then * 1.7),
            cuts: [TO_VOLTKIT],
          }),
          act(s) {
            alive(s, own, 2, 0.8);
            s.shut(blinks(own, [1.6, 2, 2.9]));
          },
        },
      ],
    };
  },
  over(c, t, { burst }, { lens }) {
    // (After the cut it thins out round whoever stands there.)
    const from =
      t < TO_VOLTKIT
        ? { ...SACK, up: BENCH.tall + 0.6 }
        : { x: 1.4, y: 2.6, up: 0.5 };
    burst(c, lens, from, t - BANG);
    drawFlourFalling(c, t, ease(t, TO_VOLTKIT, TO_VOLTKIT + 0.6));
  },
};

/** The lamps, from the oven to right over them; then nothing: Cindrake's two
 *  flames and Pyranda's one duck with the last lamp; then all three come back
 *  tiny, and show what is near them. */
const DARK = { first: 0.5, each: 0.45, fades: 0.7, back: 6.1 } as const;
const allOut = DARK.first + (LAMPS.length - 1) * DARK.each + DARK.fades;
function eveningAt(t: number): Evening {
  const left = (i: number) => {
    const at = DARK.first + i * DARK.each;
    return 1 - ease(t, at, at + DARK.fades);
  };
  const lamps = LAMPS.map((_, i) => left(i));
  return {
    lamps,
    ...{ fire: 0, workLamp: left(1) },
    dusk: 1 - ease(t, DARK.first, allOut),
  };
}
const goesDark: Clip = {
  seconds: 9,
  cast: ["voltkit", "pyranda", "mossloth", "cindrake"],
  faces: {
    voltkit: [{ from: 0, mood: "surprised" }],
    pyranda: [{ from: 0, mood: "worried" }],
    mossloth: [{ from: 0, mood: "normal" }],
    cindrake: [{ from: 0, mood: "worried" }],
  },
  shows(t, { box }) {
    const ducked =
        ease(t, allOut - 0.7, allOut) *
        (1 - ease(t, DARK.back, DARK.back + 1.4)),
      back = ease(t, DARK.back, DARK.back + 1.4),
      flicker = 0.03 * Math.sin(t * 9) * back,
      flame = mix(mix(0.92, 0.42, back), 0.13, ducked) + flicker,
      // (Tiny, but the only light there is.)
      glows = (1 - ducked) * mix(1, 1.6, back),
      eyesShine =
        ease(t, allOut - 0.35, allOut + 0.15) *
        (1 - 0.55 * ease(t, DARK.back + 0.3, DARK.back + 1.6));
    const stands = (
      it: Pick<Actor, "id" | "mood"> & Partial<Actor>,
      x: number,
      y: number,
      shuts: readonly number[],
    ): Actor => ({
      ...{ facing: "down", mouth: "shut", eyesShine, ...it },
      at: floor(x, y),
      act(s) {
        alive(s, t + x, 2.2, 0.8);
        s.shut(blinks(t, shuts));
      },
    });
    return {
      lens: alongBench(floor(4.4, 1.07), {
        ...{ focal: 2800, on: { x: 540, y: 1480 } },
      }),
      ...{ ovenOpen: false, evening: eveningAt(t) },
      things: [
        box(t < DARK.back - 0.5 ? 9 : 8, { ...BOX_LAST, up: BENCH.tall }),
      ],
      actors: [
        stands(
          {
            ...{ id: "pyranda", mood: "worried" },
            ...{ glows, arms: both(FRONT.hangs) },
            tail: {
              ...movedTail([{ at: -1, pose: PYRA }], t, {
                sway: (then) => 5 * Math.sin(then * 1.5),
              }),
              fire: Math.sqrt(flame),
            },
          },
          4.35,
          2.45,
          [4.9],
        ),
        stands(
          { id: "mossloth", mood: "normal" },
          MOSSLOTH[4].x,
          MOSSLOTH[4].y,
          [5.3],
        ),
        stands(
          {
            ...{ id: "voltkit", mood: "surprised" },
            tail: movedTail([{ at: -1, pose: VOLT }], t, {
              sway: (then) => 5 * Math.sin(then * 1.7 + 1),
            }),
          },
          4.4,
          0.4,
          [4.6],
        ),
        stands(
          {
            ...{ id: "cindrake", mood: "worried", flame, glows },
            tail: {
              ...movedTail([{ at: -1, pose: tailOf("cindrake", "rests") }], t, {
                sway: (then) => 3 * Math.sin(then * 1.6 + 2) - 3,
              }),
              fire: Math.sqrt(flame),
            },
          },
          4.5,
          -0.35,
          [5.1],
        ),
      ],
    };
  },
};

export const CLIPS = {
  balances,
  runs,
  bursts,
  "goes-dark": goesDark,
} as const satisfies Record<string, Clip>;
export type ClipName = keyof typeof CLIPS;
