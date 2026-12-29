/** The chase, the flour and the clue: shots 24 to 29. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import { movedTail } from "../../../engine/tail-moves";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { gaitAt, runOver } from "../../../engine/gait";
import { RIG_TALL } from "../../../engine/studio";
import { bump, ease } from "../../../engine/time";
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
      drives = poseIn(CINDRAKE_WITH_THE_BOX, 24);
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
            s.move(0, -0.15 * gait.rise);
          },
        },
        {
          ...{
            id: "voltkit",
            facing: "left",
            at: floor(1.85 - 0.6 * t, 2.05),
          },
          ...{ mood: "surprised", mouth: "agape", tail: TAILS.stiff },
          arms: [arm("armL", { upper: 78, fore: 88 }), arm("armR", SIDE.hangs)],
          act(s) {
            leansBack(s, -7);
            bows(s, -8);
          },
        },
      ],
    };
  },
};

/** The sneeze, between a breath in and the still floor. */
const CHOO = { from: 1.25, to: 1.75 } as const;
const HEEL = {
  x: MOSSLOTH[0].x - 0.14,
  y: MOSSLOTH[0].y + 0.05,
} as const;
const clue: KitchenShot = {
  ...{ shot: 29, seconds: 3.1, still: 0.6, livesItself: true },
  cast: ["voltkit", "mossloth"],
  faces: {
    voltkit: [{ from: 0, mood: "surprised" }],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  shows(t, { flour }) {
    const sneezes = bump(t, CHOO.from, CHOO.to);
    return {
      lens: lookingDown(floor(2.1, VOLTKIT_FLOURED.y), {
        ...{ focal: 3130, on: { x: 552, y: 840 } },
      }),
      ...{ ovenOpen: 1, evening: ALL_LIT },
      covers: flourLies(flour, { floor: [flour.prints(LONE_NUT, HEEL)] }),
      dusted: 0.9,
      actors: [
        {
          ...{ id: "voltkit", facing: "down", floured: 1 },
          at: { ...VOLTKIT_FLOURED, up: 0 },
          ...{ mood: "surprised", mouth: sneezes > 0.3 ? "agape" : "flat" },
          arms: both(sneezes > 0.3 ? FRONT.belly : FRONT.hangs),
          tail: movedTail([{ at: -1, pose: tailOf("voltkit", "rests") }], t, {
            sway: (then) => 4 * Math.sin(then * 1.7),
          }),
          act(s) {
            alive(s, t, 2, 0.8);
            s.squash(1 + 0.08 * sneezes, 1 - 0.1 * sneezes);
            s.p.head.y += 3 * sneezes;
            s.shut(Math.max(blinks(t, [0.25, 0.9]), ease(sneezes, 0.2, 0.5)));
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
