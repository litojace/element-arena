/** After the slam: shots 38 to 43. */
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
  LAMPS,
  MOSSLOTH,
  PYRANDA_ALONE,
  ROOM,
  SPOON_LANDS,
} from "../kitchen-map";
import type { Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { drawTurningAir } from "../kitchen/turning-air";
import { AT_THE_END, seenAt, SHUT } from "./after-slam";
import { bagStays } from "./bag-stays";
import { posed } from "./posed";

/** In the beam by the bench's end: only its bowl and half its handle show. */
export const STUCK: Place = {
  x: LAMPS[5] + 0.12,
  y: 1.4,
  up: ROOM.tall - 0.13,
};
/** A little of the lamps' light reaches it, up there. */
const warmLight = (at: Place): InRoom => ({
  ...{ at, shadow: [0, 0], surfaces: () => [] },
  lights: [
    {
      at: { ...at, x: at.x + 0.6, up: at.up - 0.5 },
      ...{ color: [1, 0.8, 0.55], reach: 1.5, power: 0.9 },
    },
  ],
});
/** Where the spoon is when it all but stops, and where it comes down. */
export const CAUGHT: Place = { ...SPOON_LANDS, y: 1.42, up: 1.72 },
  LANDS: Place = { ...SPOON_LANDS, up: 0.3 };
/** How it is turned, in degrees, as it is caught, a shot later, and before it
 *  lies down (at a quarter turn): slowly round, all the way. */
export const TURNS = { caught: 150, on: 250, last: 436, lies: 450 } as const;
const turning =
  (at: Place, turn: number): Clip["over"] =>
  (c, _, __, { lens }) =>
    drawTurningAir(c, lens, at, turn, 1);
const withTheBox = (shot: number): Actor => ({
  ...{ id: "pyranda", at: { ...PYRANDA_ALONE, up: 0 } },
  ...poseIn(PYRANDA_LINES, shot),
});
/** Its head and its eyes go down with the spoon. */
const looksDown = (id: Actor["id"], gaze: Actor["gaze"]): Actor => ({
  ...{ id, facing: "down", mood: "normal", mouth: "shut", gaze },
  at: AT_THE_END[id as keyof typeof AT_THE_END],
  act(s) {
    s.p.head.y += 3;
  },
});

/** The blast shook some of the flour off Mossloth too: so much is left, until
 *  we have been outside (43b). */
const STILL_DUSTED = 0.55;
/** One step short of its last one, as it has been since the nut flew over it. */
const oneStepAway: Actor = {
  ...{ id: "mossloth", facing: "down", mood: "normal", mouth: "shut" },
  ...{ at: { ...MOSSLOTH[3], up: 0 } },
  ...{ arms: both(posesOf("mossloth").front.hangs), floured: STILL_DUSTED },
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
    ...SHUT,
    lens: alongBench(STUCK, { focal: 8200, on: { x: 540, y: 760 } }),
    things: ({ stuck }) => [stuck(STUCK, 166), warmLight(STUCK)],
    who: [],
  }),
  posed(39, {
    ...SHUT,
    lens: seenAt(1.5, 2950, { feet: 1300 }),
    things: bagStays,
    who: [
      {
        ...{ id: "voltkit", at: { ...FLOUR_DRIFT, up: 0 } },
        ...poseIn(VOLTKIT_LINES, 39),
      },
      withTheBox(39),
      oneStepAway,
    ],
  }),
  posed(40, {
    ...SHUT,
    lens: seenAt(2.2, 5200, { feet: 1400, x: 640 }),
    things: bagStays,
    who: [withTheBox(40), oneStepAway],
  }),
  posed(41, {
    ...SHUT,
    lens: seenAt(2.0, 4450, { feet: 1330, x: 630, up: 1.4 }),
    things: bagStays,
    who: [
      {
        ...{ id: "mossloth", at: AT_THE_END.mossloth },
        ...{ ...poseIn(MOSSLOTH_LINES, 41), floured: STILL_DUSTED },
      },
      withTheBox(40),
    ],
  }),
  posed(42, {
    ...SHUT,
    lens: seenAt(1.35, 5600, { feet: 1350 }),
    things: ({ spoon, bag }) => [
      ...bagStays({ bag }),
      spoon(CAUGHT, TURNS.caught),
    ],
    who: [
      {
        ...{ id: "mossloth", at: AT_THE_END.mossloth },
        ...{ ...poseIn(MOSSLOTH_LINES, 42), floured: STILL_DUSTED },
      },
    ],
    over: turning(CAUGHT, TURNS.caught),
  }),
  posed(43, {
    ...SHUT,
    lens: seenAt(0.93, 2760, { feet: 1290, x: 540, up: 3.4 }),
    things: (ready) => [...putDown(ready), ready.spoon(LANDS, TURNS.last)],
    who: [
      {
        ...looksDown("pyranda", "down-right"),
        ...{ arms: both(FRONT.hangs), tail: TAILS.rests },
      },
      {
        ...looksDown("mossloth", "down-right"),
        ...{ arms: both(FRONT.hangs), floured: STILL_DUSTED },
      },
      {
        ...looksDown("voltkit", "down-left"),
        ...{ floured: 1, tail: tailOf("voltkit", "rests") },
      },
      { ...looksDown("cindrake", "down-left"), tail: TAILS.rests },
    ],
    over: turning(LANDS, TURNS.last),
  }),
];
