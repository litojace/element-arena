/** After the slam: shots 38 to 43. */
import type { Ready } from "../clips/clip";
import { both, FRONT } from "../../../engine/arm-poses";
import { TAILS, tailOf } from "../../../engine/tail-poses";
import { drawSlowBubble } from "../../../props/skills";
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
  PYRANDA_ALONE,
  ROOM,
  SPOON_LANDS,
} from "../kitchen-map";
import { lands, type Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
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
/** So big is the slow bubble, and where the spoon hangs in it. */
export const BUBBLE = 0.36,
  CAUGHT: Place = { ...SPOON_LANDS, y: 1.42, up: 1.72 },
  LANDS: Place = { ...SPOON_LANDS, up: 0.3 };
const slowBubble =
  (at: Place): Clip["over"] =>
  (c, t, _, { lens }) => {
    const { x, y, size } = lands(lens, at);
    drawSlowBubble(c, t, x, y, BUBBLE * size, 1, 0.9);
  };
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
    ],
  }),
  posed(40, {
    ...SHUT,
    lens: seenAt(2.55, 7300, { feet: 1480 }),
    things: bagStays,
    who: [withTheBox(40)],
  }),
  posed(41, {
    ...SHUT,
    lens: seenAt(2.35, 5600, { feet: 1370, up: 0.9 }),
    things: bagStays,
    who: [
      {
        ...{ id: "mossloth", at: AT_THE_END.mossloth },
        ...poseIn(MOSSLOTH_LINES, 41),
      },
      withTheBox(40),
    ],
  }),
  posed(42, {
    ...SHUT,
    lens: seenAt(1.35, 5600, { feet: 1350 }),
    things: ({ spoon, bag }) => [...bagStays({ bag }), spoon(CAUGHT, 150)],
    who: [
      {
        ...{ id: "mossloth", at: AT_THE_END.mossloth },
        ...poseIn(MOSSLOTH_LINES, 42),
      },
    ],
    over: slowBubble(CAUGHT),
  }),
  posed(43, {
    ...SHUT,
    lens: seenAt(1, 3150, { feet: 1290, x: 540, up: 3.4 }),
    things: (ready) => [...putDown(ready), ready.spoon(LANDS, 104)],
    who: [
      {
        ...looksDown("pyranda", "down-right"),
        ...{ arms: both(FRONT.hangs), tail: TAILS.rests },
      },
      { ...looksDown("mossloth", "down-right"), arms: both(FRONT.hangs) },
      {
        ...looksDown("voltkit", "down-left"),
        ...{ floured: 1, tail: tailOf("voltkit", "rests") },
      },
      { ...looksDown("cindrake", "down-left"), tail: TAILS.rests },
    ],
    over: slowBubble(LANDS),
  }),
];
