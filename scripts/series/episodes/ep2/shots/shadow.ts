/** The shadow with the axe, and who throws it: shots 10 to 14. */
import { both, FRONT, posesOf } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { EARS_OUT } from "../../../props/box-on-head";
import type { Actor } from "../cast/actors";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import type { Ready } from "../clips/clip";
import { fromFront } from "../clips/lenses";
import { BENCH, CINDRAKE_WORKS } from "../kitchen-map";
import { ALL_LIT, dimmed, lampsOut } from "../kitchen/evening";
import { posed } from "./posed";

const floor = (x: number, y: number) => ({ x, y, up: 0 });
/** Only the small lamp behind the cake is bright: it throws the shadow. */
const GLOOMY = dimmed(lampsOut(2), 0.68);
/** Paw in paw, side by side: two arms apart. */
const LINKED = { voltkit: 2, pyranda: 2.6, mossloth: 3.2 } as const;
const OUT = FRONT.out;
/** Its paws are taken: the bag stands at its feet. */
const putDown = ({ bag }: Ready) => [bag(floor(LINKED.pyranda - 0.3, 2.6))];
const linked = (
  pose: Partial<Record<keyof typeof LINKED, Partial<Actor>>> = {},
): Actor[] => [
  {
    ...{ id: "pyranda", facing: "down", at: floor(LINKED.pyranda, 2.32) },
    ...{ mood: "worried", gaze: "up-left", mouth: "small", tail: TAILS.low },
    ...{ arms: both(OUT), turned: { ears: 0.75 } },
    ...pose.pyranda,
  },
  {
    ...{ id: "voltkit", facing: "down", at: floor(LINKED.voltkit, 2.2) },
    ...{ mood: "surprised", gaze: "up-left", mouth: "strained" },
    ...{ box: { onHead: true, tip: 4 }, turned: { ears: EARS_OUT } },
    ...{ tail: TAILS.stiff, arms: both(FRONT.up, OUT) },
    ...pose.voltkit,
  },
  {
    ...{ id: "mossloth", facing: "down", at: floor(LINKED.mossloth, 2.2) },
    ...{ mood: "listening", gaze: "left", mouth: "shut" },
    arms: both(OUT, posesOf("mossloth").front.hangs),
    ...pose.mossloth,
  },
];
/** From the front, so that both horns and what it swings can be told. (It is
 *  seen from behind the wall, as it were: the spoon is on the other side.) */
const chops: Actor = {
  ...{ id: "cindrake", facing: "down", mood: "determined" },
  at: { ...CINDRAKE_WORKS, up: BENCH.tall },
  arms: both(FRONT.hip, { upper: 80, fore: 112 }),
  ...{ spoon: { arm: "armR", turn: 46 }, tail: TAILS.low },
  onWall: { x: 1.2, times: 3.2, lampUp: BENCH.tall + 0.08 },
};

export const SHADOW = [
  posed(10, {
    evening: GLOOMY,
    things: putDown,
    lens: fromFront(floor(1.85, 2.1), {
      ...{ focal: 2850, on: { x: 540, y: 1560 } },
    }),
    who: [chops, ...linked()],
  }),
  posed(11, {
    evening: GLOOMY,
    things: putDown,
    lens: fromFront(floor(2.6, 2.1), {
      ...{ focal: 5600, on: { x: 540, y: 1440 } },
    }),
    who: linked({
      pyranda: { ...poseIn(PYRANDA_LINES, 11), arms: both(OUT) },
    }),
  }),
  posed(12, {
    evening: GLOOMY,
    things: putDown,
    lens: fromFront(floor(3, 2.2), {
      ...{ focal: 6800, on: { x: 500, y: 1440 } },
    }),
    who: linked({
      mossloth: {
        ...poseIn(MOSSLOTH_LINES, 12),
        arms: both(OUT, posesOf("mossloth").front.hangs),
      },
    }),
  }),
  posed(13, {
    evening: dimmed(ALL_LIT, 0.8),
    lens: fromFront(
      { x: 0.55, y: BENCH.lane, up: BENCH.tall },
      { focal: 4300, on: { x: 540, y: 1330 } },
    ),
    who: [
      {
        ...{
          id: "cindrake",
          at: { x: 0.95, y: BENCH.lane - 0.15, up: BENCH.tall },
        },
        ...poseIn(CINDRAKE_LINES, 13),
      },
    ],
  }),
  posed(14, {
    lens: fromFront(
      { x: 1.05, y: BENCH.lane, up: BENCH.tall },
      { focal: 6400, on: { x: 540, y: 1400 } },
    ),
    who: [
      {
        ...{ id: "cindrake", at: { x: 1.15, y: BENCH.lane, up: BENCH.tall } },
        ...poseIn(CINDRAKE_LINES, 14),
      },
    ],
  }),
];
