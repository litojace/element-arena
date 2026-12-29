/** The chase, the flour and the clue: shots 24 to 29. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { movedTail } from "../../../engine/tail-moves";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { gaitAt, runOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import { bump, ease, mix } from "../../../engine/time";
import { fromFront, lookingDown } from "../clips/lenses";
import { CINDRAKE_WITH_THE_BOX } from "../cast/cindrake-box-poses";
import { poseIn } from "../cast/line-pose";
import { bows, leansBack } from "../cast/leaning";
import {
  BENCH,
  LONE_NUT,
  MOSSLOTH,
  VOLTKIT_FLOURED,
  floor,
} from "../kitchen-map";
import { ALL_LIT } from "../kitchen/evening";
import { drawFlourFalling } from "../kitchen/flour-burst";
import { flourLies } from "./over-flour";
import type { KitchenShot } from "./shot";

/** Where Cindrake is on its run along the bench. */
const RUNS = { at: 0.62, when: 0.8, speed: 1.05 } as const;
const runsOff = runOver({
  ...{ from: 2, to: -1.5, size: 1 / RIG_TALL },
  ...{ step: 25, reach: 6.8, rises: 3, lifts: 4.4 },
});
/** Voltkit after it, on the floor. */
const FOLLOWS = { from: 2.12, speed: 0.72 } as const;
const runsAfter = runOver({
  ...{ from: 3, to: 0, size: 1 / RIG_TALL },
  ...{ step: 22, reach: 6.4, rises: 2.4, lifts: 4 },
});
const snatches: KitchenShot = {
  ...{ shot: 24, seconds: 1.6, still: 0.8 },
  cast: ["cindrake", "voltkit"],
  faces: {
    cindrake: [{ from: 0, mood: "determined" }],
    voltkit: [{ from: 0, mood: "surprised" }],
  },
  shows(t) {
    const x = RUNS.at - RUNS.speed * (t - RUNS.when),
      gait = gaitAt(runsOff, { x, y: 0, size: 1 / RIG_TALL }, "left"),
      drives = poseIn(CINDRAKE_WITH_THE_BOX, 24),
      behind = FOLLOWS.from - FOLLOWS.speed * t,
      follows = gaitAt(
        runsAfter,
        { x: behind, y: 0, size: 1 / RIG_TALL },
        "left",
      );
    return {
      lens: fromFront(
        { x: x + 0.27, y: BENCH.lane, up: BENCH.tall },
        { focal: 4100, on: { x: 540, y: 1130 } },
      ),
      ...{ ovenOpen: 1, evening: ALL_LIT },
      actors: [
        {
          ...{ id: "cindrake", at: { x, y: BENCH.lane, up: BENCH.tall } },
          ...{ ...drives, legs: gait.legs },
          act(s) {
            drives.act?.(s);
            s.move(0, -0.1 * gait.rise);
          },
        },
        {
          ...{
            id: "voltkit",
            facing: "left",
            at: floor(behind, 2.05),
            legs: follows.legs,
          },
          ...{ mood: "surprised", mouth: "agape", tail: TAILS.stiff },
          arms: [arm("armL", { upper: 78, fore: 88 }), arm("armR", SIDE.hangs)],
          act(s) {
            leansBack(s, -7);
            bows(s, -8);
            s.move(0, -0.15 * follows.rise);
          },
        },
      ],
    };
  },
};

/** The sneeze, between a breath in and the still floor. */
/** (On the sound of it: twice in, then out.) */
const CHOO = { from: 2.08, to: 2.75 } as const,
  BREATHES_IN = [0.6, 1.5] as const;
/** The last of the prints: a step clear of the shadow Mossloth stands in. */
const CLEAR = 0.2;
const HEEL = {
  x: mix(MOSSLOTH[0].x - 0.14, LONE_NUT.x, CLEAR),
  y: mix(MOSSLOTH[0].y + 0.05, LONE_NUT.y, CLEAR),
} as const;
const clue: KitchenShot = {
  ...{ shot: 29, seconds: 3.1, still: 0.6, livesItself: true },
  cast: ["voltkit", "mossloth"],
  faces: {
    voltkit: [{ from: 0, mood: "surprised" }],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  shows(t, { flour }) {
    const sneezes = bump(t, CHOO.from, CHOO.to),
      [first, second] = BREATHES_IN,
      firstAh = bump(t, first, first + 0.8),
      breath =
        0.6 * firstAh +
        ease(t, second, CHOO.from - 0.1) *
          (1 - ease(t, CHOO.from, CHOO.from + 0.12));
    return {
      lens: lookingDown(floor(2.1, VOLTKIT_FLOURED.y), {
        ...{ focal: 3130, on: { x: 552, y: 885 } },
      }),
      ...{ ovenOpen: 1, evening: ALL_LIT },
      covers: flourLies(flour, { floor: [flour.prints(LONE_NUT, HEEL)] }),
      dusted: 0.9,
      actors: [
        {
          ...{ id: "voltkit", facing: "down", floured: 1 },
          at: { ...VOLTKIT_FLOURED, up: 0 },
          ...{
            mood: "surprised",
            mouth: sneezes > 0.3 ? "agape" : firstAh > 0.25 ? "small" : "flat",
          },
          arms: both(sneezes > 0.3 ? FRONT.belly : FRONT.hangs),
          tail: movedTail([{ at: -1, pose: tailOf("voltkit", "rests") }], t, {
            sway: (then) => 4 * Math.sin(then * 1.7),
          }),
          act(s) {
            alive(s, t, 2, 0.8);
            s.squash(
              1 + 0.1 * sneezes - 0.03 * breath,
              1 - 0.13 * sneezes + 0.05 * breath,
            );
            s.p.head.y += 4 * sneezes - 1.5 * breath;
            s.shut(
              Math.max(
                blinks(t, [0.25, 0.9]),
                ease(sneezes, 0.2, 0.5),
                0.55 * breath,
              ),
            );
          },
        },
        {
          ...{ id: "mossloth", facing: "right", mood: "normal" },
          ...{ at: { ...MOSSLOTH[0], up: 0 }, mouth: "shut" },
          act: (s) => alive(s, t, 3, 0.8),
        },
      ],
    };
  },
  over(c, t) {
    drawFlourFalling(c, t, 1 - ease(t, 0.4, 2.2));
    // (Out of the white of the shot before.)
    c.save();
    c.globalAlpha = 0.95 * (1 - ease(t, 0, 0.45));
    c.fillStyle = "#faf9f8";
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  },
};
export const CHASE: readonly KitchenShot[] = [snatches, clue];
