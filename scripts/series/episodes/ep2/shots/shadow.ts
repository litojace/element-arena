/** The shadow with the axe, and who throws it: shots 10 to 14. */
import { both, FRONT, posesOf } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import { SPARED, type Actor } from "../cast/actors";
import { CINDRAKE_LINES } from "../cast/cindrake-poses";
import { poseIn } from "../cast/line-pose";
import { MOSSLOTH_LINES } from "../cast/mossloth-poses";
import { PYRANDA_LINES } from "../cast/pyranda-poses";
import type { Ready } from "../clips/clip";
import { fromFront, lookingDown, skimming } from "../clips/lenses";
import { BENCH, CINDRAKE_STANDS, CINDRAKE_WORKS, floor } from "../kitchen-map";
import { ALL_LIT, dimmed, lampsOut } from "../kitchen/evening";
import type { Lens, Place } from "../kitchen/lens";
import { LINKED } from "./linked";
import { posed } from "./posed";

/** Only the small lamp behind the cake is bright: it throws the shadow. */
const GLOOMY = dimmed(lampsOut(2), 0.68);
const OUT = FRONT.out;
/** Voltkit's: its end comes up where Pyranda's paw is. */
const IN_ITS_PAW = { bends: [-16, -4, 14, 40, 76] };
/** Its paws are taken: the bag stands at its feet. */
export const BAG_DOWN = floor(LINKED.pyranda - 0.3, 2.6);
export const putDown = ({ bag }: Ready, at: Place = BAG_DOWN) => {
  const it = bag(at);
  // (As much light left on it as on them: its paper stays a warm brown.)
  return [
    {
      ...it,
      surfaces: (lens: Lens) =>
        it.surfaces(lens).map((own) => ({ ...own, spared: SPARED })),
    },
  ];
};
const linked = (
  pose: Partial<Record<keyof typeof LINKED, Partial<Actor>>> = {},
): Actor[] => [
  {
    // (A step back: its long ears go behind both of theirs.)
    ...{ id: "pyranda", facing: "down", at: floor(LINKED.pyranda, 2.06) },
    ...{ mood: "worried", mouth: "small", tail: TAILS.low },
    ...{ arms: both(OUT), turned: { ears: 0.75 } },
    ...pose.pyranda,
  },
  {
    ...{ id: "voltkit", facing: "down", at: floor(LINKED.voltkit, 2.2) },
    // (Straight ahead: what is behind them they dare not look at.)
    ...{ mood: "surprised", mouth: "strained" },
    ...{ box: { onHead: true, tip: 4 } },
    ...{ tail: IN_ITS_PAW, arms: both(FRONT.up, OUT) },
    ...pose.voltkit,
  },
  {
    ...{ id: "mossloth", facing: "down", at: floor(LINKED.mossloth, 2.2) },
    ...{ mood: "listening", mouth: "shut" },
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
/** Its shadow stays over them, its arm up, until it is told. */
const hangsOver = (x: number, times = 3.25): Actor => ({
  ...chops,
  onWall: { x, times, lampUp: BENCH.tall + 0.08 },
});

export const SHADOW = [
  posed(10, {
    evening: GLOOMY,
    things: (ready) => putDown(ready),
    // (From their knees: the shadow climbs over the beams.)
    lens: skimming(floor(2.05, 2.1), {
      ...{ focal: 1880, up: 0.45, on: { x: 540, y: 1240 } },
    }),
    who: [chops, ...linked()],
  }),
  posed(11, {
    evening: GLOOMY,
    things: (ready) => putDown(ready),
    lens: lookingDown(floor(2.5, 2.1), {
      focal: 2250,
      on: { x: 560, y: 1315 },
    }),
    who: [
      hangsOver(1.2),
      ...linked({
        pyranda: { ...poseIn(PYRANDA_LINES, 11), arms: both(OUT) },
      }),
    ],
  }),
  posed(12, {
    evening: GLOOMY,
    things: (ready) => putDown(ready),
    // (Whose line it is stands in the middle, whole. Of Pyranda an ear and the
    // tail: a face is in the picture or out of it, and so is a paw to hold.)
    lens: skimming(floor(LINKED.mossloth, 2.2), {
      ...{ focal: 4300, on: { x: 500, y: 1330 } },
    }),
    who: [
      // (So far along that its spoon is whole before the nose of who knows.)
      hangsOver(1.62, 2.35),
      ...linked({
        pyranda: { at: floor(LINKED.pyranda - 0.34, 2.06) },
        mossloth: poseIn(MOSSLOTH_LINES, 12),
      }),
    ],
  }),
  posed(13, {
    evening: dimmed(ALL_LIT, 0.8),
    lens: skimming(
      { x: 0.5, y: BENCH.lane, up: BENCH.tall },
      { focal: 3300, on: { x: 540, y: 1270 } },
    ),
    who: [
      {
        ...{ id: "cindrake", at: CINDRAKE_STANDS },
        ...poseIn(CINDRAKE_LINES, 13),
      },
    ],
  }),
  posed(14, {
    lens: fromFront(
      { ...CINDRAKE_STANDS, x: CINDRAKE_STANDS.x - 0.05 },
      { focal: 7600, on: { x: 560, y: 1420 } },
    ),
    who: [
      {
        ...{ id: "cindrake", at: CINDRAKE_STANDS },
        ...poseIn(CINDRAKE_LINES, 14),
      },
    ],
  }),
];
