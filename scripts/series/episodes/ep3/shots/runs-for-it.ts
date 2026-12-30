/** Shots 25, 26 and 28: the box back on its head, Voltkit runs as far as the wire
 *  lets it: along the roof, to the stairs' door, round the tank. */
import { arm, both, SIDE } from "../../../engine/arm-poses";
import type { LegPose } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack } from "../../ep2/cast/leaning";
import { facingRight } from "../../ep2/cast/strides";
import type { Actor } from "../cast/roof-actors";
import { liveWire, wireLight } from "../props/live-wire";
import { facing, lowBy } from "../roof/views";
import { coilemurPulls } from "./hangs-on-tail";
import type { RoofShot } from "./shot";

/** One great stride to the left, both feet off the ground: one far out ahead,
 *  one far behind. */
export const RUNNING: readonly LegPose[] = [
  {
    ...{ leg: "legL", hip: { x: -6, y: -9 }, foot: { x: -17.5, y: -6 } },
    ...{ toes: -1, sole: 0.55 },
  },
  {
    ...{ leg: "legR", hip: { x: 5, y: -8.8 }, foot: { x: 16.5, y: -7.4 } },
    ...{ toes: -1, sole: -0.95, near: true },
  },
];
const ON_HEAD = { onHead: true, tip: 4 } as const;
const runner = (look: Partial<Actor> & Pick<Actor, "at">): Actor => ({
  ...{ id: "voltkit", facing: "left", legs: RUNNING, tail: TAILS.streams },
  // (Out of breath, and it wants away.)
  ...{ mood: "determined", mouth: "shout", box: ON_HEAD, layer: 3 },
  arms: [arm("armL", SIDE.farReaches), arm("armR", SIDE.behind)],
  act: (s) => leansBack(s, -9),
  ...look,
});
/** The wire is hooked to its coat's back, so far behind it and so high. */
const HOOKED = { behind: 0.22, up: 0.4 } as const;
/** Pulled out of something beyond the picture, `long` to the right. */
export function wireOn({ at }: Pick<Actor, "at">, long: number, rises = 0) {
  const to = { ...at, x: at.x + HOOKED.behind, up: at.up + HOOKED.up },
    from = { x: to.x + long, y: at.y, up: to.up + rises };
  return {
    things: [liveWire(from, to, 2)],
    lights: [wireLight({ ...to, x: to.x + 0.9 }, to)],
  };
}

const ALONG = { at: { x: 0.8, y: 0.4, up: 0.09 } },
  AT_DOOR = { at: { x: -4.62, y: -1.75, up: 0.2 } },
  ROUND_TANK = { at: { x: 0.12, y: -1.75, up: 0.08 } },
  TROTS_OFF = { x: 1.55, y: 0.4, up: 0 };
export const RUNS_FOR_IT: readonly RoofShot[] = [
  {
    shot: 25,
    lens: facing(1.68, 3.5, { y: 0.5, horizon: 720, eyeUp: 1.4 }),
    staged: () => ({
      ...wireOn(ALONG, 3.4, -0.06),
      who: [
        runner(ALONG),
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.stiff },
          ...{ at: { x: 2.88, y: 1.2, up: 0 } },
          ...{ mood: "surprised", mouth: "agape" },
          arms: [arm("armL", SIDE.farReaches), arm("armR", SIDE.reaches)],
        },
        {
          ...{ id: "mossloth", facing: "left", leaves: true },
          ...{ at: { x: 2.3, y: 1.1, up: 0 } },
          ...{ mood: "gentle", mouth: "shut" },
        },
      ],
    }),
  },
  {
    shot: 26,
    lens: facing(-4.6, 1.9, { y: -1.75, horizon: 380 }),
    staged: () => ({
      ...wireOn(AT_DOOR, 1.6, -0.05),
      who: [
        runner({
          ...{ ...AT_DOOR, mouth: "strained" },
          arms: [
            arm("armL", SIDE.farBehind),
            { ...arm("armR", { upper: 84, fore: 128 }), layer: "over" },
          ],
          act: (s) => leansBack(s, -8),
        }),
      ],
    }),
  },
  {
    shot: 28,
    lens: lowBy({ x: 0.75, y: 3.4, up: 0.5 }, 2.9, -1.75, 1000),
    staged: ({ metal }) => ({
      ...wireOn(ROUND_TANK, 3, 0.04),
      who: [
        runner(ROUND_TANK),
        // Off to its door, to make cocoa.
        coilemurPulls(metal, {
          ...{ facing: "right", at: TROTS_OFF, gaze: undefined },
          ...{ mood: "happy", legs: facingRight(RUNNING), layer: 4 },
          arms: both(SIDE.farHangs, SIDE.hangs),
        }),
      ],
    }),
  },
];
