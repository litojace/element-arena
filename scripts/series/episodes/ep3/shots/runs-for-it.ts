/** Shots 25 and 26: the box back on its head, Voltkit runs as far as the wire
 *  lets it: along the roof, to the stairs' door. */
import { arm, both, FRONT, SIDE } from "../../../engine/arm-poses";
import type { LegPose } from "../../../engine/legs";
import { TAILS } from "../../../engine/tail-poses";
import { leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { liveWire, wireLight } from "../props/live-wire";
import type { Place } from "../../ep2/kitchen/lens";
import { facing } from "../roof/views";
import { onSheet } from "../cast/figure-sheet";
import { BEFORE_COILEMUR } from "./before-coilemur";
import { coilemurPulls, Y } from "./hangs-on-tail";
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
/** No longer than it is seen. */
const SEEN = 3.6;
/** From the tail's tip to its back, as much of it as is near the runner. */
export function wireBetween(tip: Place, { at }: Pick<Actor, "at">) {
  const far = tip.x - at.x - HOOKED.behind,
    k = Math.min(1, SEEN / far);
  return wireOn({ at }, k * far, k * (tip.up - at.up - HOOKED.up));
}
/** Pulled out of something beyond the picture, `long` to the right. */
export function wireOn({ at }: Pick<Actor, "at">, long: number, rises = 0) {
  const to = { ...at, x: at.x + HOOKED.behind, up: at.up + HOOKED.up },
    from = { x: to.x + long, y: at.y, up: to.up + rises };
  return {
    things: [liveWire(from, to, 2)],
    lights: [wireLight({ ...to, x: to.x + 0.9 }, to)],
  };
}

/** From its feet, on its sheet. */
const TO_THE_HANDLE = onSheet({ x: -0.43, up: 0.28 });
/** Our eye runs along with it. */
export const alongTheRoof = (x: number) =>
  facing(x, 3.5, { y: 0.2, horizon: 720, eyeUp: 1.4 });
const ALONG = { at: { x: 7.5, y: Y, up: 0.34 } },
  AT_DOOR = { at: { x: -4.66, y: -1.75, up: 0.2 } };
export const RUNS_FOR_IT: readonly RoofShot[] = [
  {
    shot: 25,
    lens: alongTheRoof(7.5),
    state: { houseDoor: 1 },
    staged: ({ metal }) => ({
      who: [
        runner(ALONG),
        coilemurPulls(metal, {
          ...{ mood: "happy", gaze: undefined, arms: both(FRONT.shows) },
        }),
        {
          ...{ id: "pyranda", facing: "left", tail: TAILS.streams },
          ...{ at: { x: BEFORE_COILEMUR.pyranda, y: Y, up: 0 } },
          ...{ mood: "worried", mouth: "agape", legs: RUNNING },
          arms: [arm("armL", SIDE.farReaches), arm("armR", SIDE.reaches)],
        },
        {
          ...{ id: "mossloth", facing: "right", leaves: true },
          ...{ at: { x: BEFORE_COILEMUR.mossloth, y: -1.2, up: 0 } },
          ...{ mood: "listening", mouth: "shut" },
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
            // As far as it will go, under its chin.
            {
              ...arm("armR", { upper: 84, fore: 92 }),
              rests: { on: TO_THE_HANDLE, much: 1, gives: 0.6 },
              layer: "over",
            },
          ],
          act: (s) => leansBack(s, -3),
        }),
      ],
    }),
  },
];
