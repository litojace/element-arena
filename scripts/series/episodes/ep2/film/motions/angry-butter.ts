/** Cindrake takes whatever happens for the butter's doing, twice: shots 25b and
 *  29b. Where it looks tells whom it means. */
import type { ArmPose } from "../../../../engine/arms";
import { arm, FRONT } from "../../../../engine/arm-poses";
import { tailBetween } from "../../../../engine/tail-moves";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, ease, mix } from "../../../../engine/time";
import { leansBack, tilts } from "../../cast/leaning";
import { CINDRAKE_DRIFTED, floor } from "../../kitchen-map";
import type { Moment } from "../moment";
import type { Motion } from "../motion";
import {
  BEHIND_THE_BOX,
  armsThrough,
  since,
  trucked,
  walks,
  winksAt,
} from "../moves";

/** Seconds of 25b: the spoon goes up, down on the lid, and stays there. */
const RAPS = { up: 1.52, high: 1.7, hits: 1.82 } as const;
/** How far it runs, in units, about where its still has it. */
const RUNS = { from: 0.2, to: -0.3 } as const;
/** From the still's, where its bowl touches the lid, how far the arm and its
 *  spoon are up: over the lid while it speaks, and high before the rap. */
const HOVERS = { fore: 9, spoon: 7 } as const,
  LIFTED = { fore: 24, spoon: 24 } as const;
const upBy = (t: number, by: "fore" | "spoon") =>
  mix(HOVERS[by], LIFTED[by], ease(t, RAPS.up, RAPS.high)) *
  (1 - ease(t, RAPS.high, RAPS.hits));
const wouldSay: Motion = {
  nears: 0.02,
  who({ t, lasts }, still) {
    const { at, arms = [], spoon } = still("cindrake"),
      runs = walks(
        "cindrake",
        {
          ...{ from: at.x + RUNS.from, to: at.x + RUNS.to, facing: "left" },
          ...{ start: -0.4, end: lasts + 0.05, pace: "run", ramp: 0.01 },
          shorter: BEHIND_THE_BOX,
        },
        t,
      ),
      raps = (it: ArmPose): ArmPose =>
        it.arm === "armR"
          ? {
              ...it,
              bones: { ...it.bones, fore: it.bones.fore + upBy(t, "fore") },
            }
          : it;
    return {
      cindrake: {
        ...{ at: { ...at, x: runs.along }, legs: runs.legs },
        arms: arms.map(raps),
        spoon: spoon && { ...spoon, turn: spoon.turn + upBy(t, "spoon") },
        // (It says it to the lid: a nod on the rap.)
        act: (s) =>
          s.move(0, 0.8 * bump(t, RAPS.hits - 0.04, RAPS.hits + 0.16)),
      },
    };
  },
  scene: ({ t, lasts }, still) => ({
    lens: trucked(still.lens, mix(RUNS.from, RUNS.to, t / lasts)),
  }),
};

/** Seconds of 29b until it speaks: its flame, then its head. */
const COMES_UP = { flame: 0.05, head: 0.2, all: 0.46 } as const;
/** So deep in the drift only its flame can be out, in units; and how high the
 *  drift stands before it. */
const DEEP = 0.78,
  DRIFT = 0.12;
/** Seconds after its first sound: what "angry" and "butter" begin at. */
const SAYS = { angry: 0.62, butter: 1.16 } as const;
const HANGS = { upper: 50, fore: 3 } as const;
/** Over its kitchen, from one end to the other, and then to the box. */
const looksOver = (m: Moment) =>
  since(
    [
      [-1, "right"],
      [0.62, "up-right"],
      [0.9, "up"],
      [m.says() + SAYS.angry, "left"],
    ] as const,
    m.t,
  );
const veryAngry: Motion = {
  nears: 0.05,
  who(m, still) {
    const { t } = m,
      { arms: raised = [], spoon } = still("cindrake"),
      flame = ease(t, COMES_UP.flame, COMES_UP.flame + 0.1),
      head = ease(t, COMES_UP.head, COMES_UP.all),
      turns = m.says() + SAYS.angry,
      decides = m.says() + SAYS.butter,
      knows = decides - 0.05,
      sure = t >= knows,
      up = ease(t, decides - 0.12, decides + 0.18);
    return {
      cindrake: {
        ...{ anew: true, within: DRIFT },
        lifted: -DEEP * (1 - 0.32 * flame - 0.68 * head),
        ...(sure ? {} : ({ mood: "surprised", mouth: "small" } as const)),
        tail: tailBetween(TAILS.low, TAILS.stiff, up),
        gaze: looksOver(m),
        arms: armsThrough(
          [
            { at: -1, arms: [arm("armL", FRONT.belly), arm("armR", HANGS)] },
            { at: decides - 0.12, arms: raised, over: 0.3 },
          ],
          t,
        ),
        spoon: spoon && { ...spoon, turn: mix(150, spoon.turn, up) },
        flame:
          mix(0.7, 1, flame) +
          0.25 * bump(t, COMES_UP.flame, COMES_UP.flame + 0.24) +
          0.3 * up,
        act(s) {
          // (Head and shoulders go along with its eyes: over the kitchen to
          //  one side, then round to the box on the other.)
          const over = ease(t, 0.42, 0.7) * (1 - ease(t, turns - 0.08, turns)),
            round = ease(t, turns - 0.08, turns + 0.2);
          leansBack(s, 9 * round - 5 * over);
          tilts(s, 5 * over - 6 * round);
          // (Its other face comes behind a blink.)
          s.shut(winksAt(t, [knows]));
          s.squash(
            1 - 0.05 * bump(t, COMES_UP.head, COMES_UP.all + 0.1),
            1 + 0.07 * bump(t, COMES_UP.head, COMES_UP.all + 0.1),
          );
        },
      },
    };
  },
  over(c, t, { poof }, { lens }) {
    const at = floor(CINDRAKE_DRIFTED.x, CINDRAKE_DRIFTED.y + 0.3);
    poof(c, lens, { ...at, up: 0.22 }, t - COMES_UP.flame, {
      ...{ wide: 0.4, lasts: 0.4 },
    });
    poof(c, lens, { ...at, up: 0.12 }, t - COMES_UP.head, {
      ...{ wide: 0.62, lasts: 0.42 },
    });
  },
  faces: {
    cindrake: [
      { mood: "surprised", gaze: "right" },
      { mood: "surprised", gaze: "up-right" },
      { mood: "surprised", gaze: "up" },
      { mood: "surprised", gaze: "left" },
      { mood: "determined", gaze: "left" },
    ],
  },
};

export const ANGRY_BUTTER_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 25.5: wouldSay, 29.5: veryAngry },
};
