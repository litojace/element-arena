/** After the slam: shots 38 to 43. */
import { sittingLegsToUs } from "../../../engine/legs";
import type { Ready } from "../clips/clip";
import { both, FRONT, posesOf } from "../../../engine/arm-poses";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import type { Actor } from "../cast/actors";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import type { Clip } from "../clips/clip";
import { alongBench } from "../clips/lenses";
import {
  FLOUR_DRIFT,
  MOSSLOTH,
  PYRANDA_ALONE,
  SPOON_LANDS,
} from "../kitchen-map";
import type { Place } from "../kitchen/lens";
import { drawBubbleRound } from "../kitchen/slow-bubble";
import { AT_THE_END, seenAt, SHUT } from "./after-slam";
import { bagStays } from "./bag-stays";
import { posed } from "./posed";
import { HANGS, STUCK, warmLight } from "./spoon-in-beam";

/** The bubble has the spoon from here on, and takes it down to here. */
export const CAUGHT: Place = { ...SPOON_LANDS, up: 1.78 },
  SINKS_TO: Place = { ...SPOON_LANDS, up: 0.2 };
/** Before their faces. */
const HALF_DOWN: Place = { ...SPOON_LANDS, up: 0.62 };
/** How it is turned, in degrees: as it is caught, a shot later, as the bubble
 *  lets go of it, and as it lies. Slowly, as if in honey. */
export const TURNS = { caught: 164, on: 142, last: 134, lies: 90 } as const;
/** Up at the beam. */
export const atTheBeam = {
  ...SHUT,
  lens: alongBench(STUCK, { focal: 8200, on: { x: 540, y: 760 } }),
  who: [],
};
/** Four of them, the box put down, and all the ceiling over them. */
export const ALL_FOUR = { focal: 3000, feet: 1300 } as const;
const inTheBubble =
  (at: Place): Clip["over"] =>
  (c, t, _, { lens }) =>
    drawBubbleRound(c, lens, t, at, {});
const withTheBox = (shot: number): Actor => ({
  ...{ id: "pyranda", at: { ...PYRANDA_ALONE, up: 0 } },
  ...poseIn(PYRANDA_LINES, shot),
});
/** Its head and its eyes follow the spoon. */
const follows = (
  id: Actor["id"],
  gaze: Actor["gaze"],
  way: "up" | "down",
): Actor => ({
  ...{ id, facing: "down", mood: "normal", mouth: "shut", gaze },
  at: AT_THE_END[id as keyof typeof AT_THE_END],
  act(s) {
    s.p.head.y += way === "down" ? 3 : -2;
  },
});
/** A palm to the left: its face and both its ears are beside the bubble. */
const BY_THE_BUBBLE = {
  ...AT_THE_END.mossloth,
  y: AT_THE_END.mossloth.y + 0.07,
};
/** The blast shook some of the flour off Mossloth too: so much is left, until
 *  we have been outside (43b). */
const STILL_DUSTED = 0.55;
/** One step short of its last one, as it has been since the nut flew over it. */
const oneStepAway: Actor = {
  ...{ id: "mossloth", facing: "down", mood: "normal", mouth: "shut" },
  ...{ at: { ...MOSSLOTH[3], up: 0 } },
  ...{ arms: both(posesOf("mossloth").front.hangs), floured: STILL_DUSTED },
};
/** The blast threw Cindrake off the bench, on our side of it: there it sits,
 *  far behind; then it gets up, and three steps along the bench. */
export const CINDRAKE_COMES = {
  from: { x: 0.1, y: 3.35, up: 0 },
  to: { x: 0.66, y: 3.35, up: 0 },
} as const;
const byTheOven: Actor = {
  ...{ id: "cindrake", facing: "down", mood: "surprised", gaze: "up" },
  ...{ mouth: "small", at: CINDRAKE_COMES.from, tail: TAILS.rests },
  ...{ arms: both(FRONT.lap), legs: sittingLegsToUs(), sits: 1 },
};
/** Pyranda has put the box down before itself, clear of its feet. */
const BOX_ON_THE_FLOOR = {
  ...AT_THE_END.pyranda,
  x: AT_THE_END.pyranda.x + 0.55,
};
export const putDown = (ready: Pick<Ready, "bag" | "box">) => [
  ...bagStays(ready),
  ready.box(9, BOX_ON_THE_FLOOR, -90),
];

export const STILL_COUNTS = [
  posed(38, {
    ...atTheBeam,
    things: ({ stuck }) => [stuck(STUCK, HANGS), warmLight()],
  }),
  posed(39, {
    ...SHUT,
    // (The beam and the floor: the spoon hangs over them.)
    lens: seenAt(1.5, 2400, { feet: 1330 }),
    things: bagStays,
    who: [
      {
        ...{ id: "voltkit", at: { ...FLOUR_DRIFT, up: 0 } },
        ...poseIn(VOLTKIT_LINES, 39),
      },
      withTheBox(39),
      oneStepAway,
      byTheOven,
    ],
  }),
  posed(40, {
    ...SHUT,
    lens: seenAt(2.2, 5200, { feet: 1400, x: 640 }),
    things: bagStays,
    who: [withTheBox(40), oneStepAway, byTheOven],
  }),
  posed(41, {
    ...SHUT,
    // (Near enough to read three faces; the ceiling is 42's.)
    lens: seenAt(2.1, 4300, { feet: 1310 }),
    things: bagStays,
    who: [
      {
        ...{ id: "mossloth", at: AT_THE_END.mossloth },
        ...{ ...poseIn(MOSSLOTH_LINES, 41), floured: STILL_DUSTED },
      },
      withTheBox(40),
      {
        ...{ id: "cindrake", facing: "down", mood: "surprised", gaze: "up" },
        ...{ mouth: "small", at: CINDRAKE_COMES.to, tail: TAILS.rests },
        arms: both(FRONT.hangs),
      },
    ],
  }),
  posed(42, {
    ...atTheBeam,
    things: ({ stuck }) => [stuck(STUCK, HANGS), warmLight()],
  }),
  posed(42.5, {
    ...SHUT,
    lens: seenAt(1.1, ALL_FOUR.focal, { feet: ALL_FOUR.feet }),
    things: (ready) => [...putDown(ready), ready.spoon(CAUGHT, TURNS.caught)],
    who: [
      {
        ...follows("pyranda", "up-right", "up"),
        ...{ arms: both(FRONT.hangs), tail: TAILS.rests },
      },
      {
        ...{ id: "mossloth", at: BY_THE_BUBBLE },
        ...{ ...poseIn(MOSSLOTH_LINES, 42.5), floured: STILL_DUSTED },
      },
      {
        ...follows("voltkit", "up-left", "up"),
        ...{ floured: 1, tail: tailOf("voltkit", "rests") },
      },
      { ...follows("cindrake", "up-left", "up"), tail: TAILS.rests },
    ],
    over: inTheBubble(CAUGHT),
  }),
  posed(43, {
    ...SHUT,
    lens: seenAt(0.93, 2760, { feet: 1290, x: 540, up: 3.4 }),
    things: (ready) => [...putDown(ready), ready.spoon(HALF_DOWN, TURNS.last)],
    who: [
      {
        ...follows("pyranda", "down-right", "down"),
        ...{ arms: both(FRONT.hangs), tail: TAILS.rests },
      },
      {
        ...follows("mossloth", "down-right", "down"),
        at: BY_THE_BUBBLE,
        ...{ arms: both(FRONT.hangs), floured: STILL_DUSTED },
      },
      {
        ...follows("voltkit", "down-left", "down"),
        ...{ floured: 1, tail: tailOf("voltkit", "rests") },
      },
      { ...follows("cindrake", "down-left", "down"), tail: TAILS.rests },
    ],
    over: inTheBubble(HALF_DOWN),
  }),
];
