/** Shot 47, the laugh: all of them asleep under one blanket, Voltkit with the
 *  tail in its arms, and Pyranda bolt upright on guard, eyes shut. */
import { both } from "../../../engine/arm-poses";
import { alive, asleep } from "../../../engine/acting";
import { layArm } from "../../../engine/lay-arm";
import { sittingLegsToUs } from "../../../engine/legs";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor, DrawsOn } from "../cast/roof-actors";
import { blanket, HEM_LOW, type Covered } from "../props/blanket";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { hatOn } from "../props/hat-on";
import type { RoofThings } from "../props/roof-things";
import { AT_ITS_NOSE, sleepBubble } from "../props/sleep-bubble";
import { BY_THE_FLAME } from "../roof/night";
import { facing } from "../roof/views";
import type { RoofShot } from "./shot";

const Y = -0.95;
/** Fast asleep, each breathing at its own pace. */
const sleeper = (
  id: Actor["id"],
  x: number,
  pace: number,
  tilt: number,
  t: number,
): Actor => ({
  ...{ id, facing: "down", at: { x, y: Y, up: 0 }, sits: 1, foot: HEM_LOW },
  legs: sittingLegsToUs(),
  act(s) {
    asleep(s, id, 0.6 + t, pace);
    tilts(s, tilt);
  },
});
/** In the row as they will sit when they wake (shot 51): Coilemur on Voltkit's
 *  other side. */
const IN_ROW = { mossloth: 5.27, voltkit: 6.0, coilemur: 6.55 } as const;
/** Before the gap between Voltkit and Coilemur, where it is in the morning as
 *  well (shot 51). */
export const BOX_BY_NIGHT = { x: 6.27, y: Y + 2.85 } as const;
/** Coilemur's, from its back round before Voltkit's chest: on Voltkit's own
 *  sheet, its forearms over it. */
const HUGGED: CoilTail = {
  root: { x: 54, up: 10 },
  spine: [
    [0, 0, 8],
    [-36, 0, 9.4],
    [-72, -6, 10],
    [-106, -13, 10.4],
    [-140, -20, 10.4],
    [-166, -38, 10],
    [-174, -64, 9.6],
  ],
  turns: 10,
};
const forearmsOver: DrawsOn = ({ studio, arms, p }) => {
  for (const pose of p.arms ?? [])
    layArm(studio, arms, p, pose, { only: "forearm" });
};

/** What is under the blanket, from its middle: four bellies and pairs of
 *  knees, and between Voltkit and Pyranda the bucket. The bell and the
 *  umbrella's handle look out. */
const SITS = [-97, -24, 31, 89] as const,
  KNEES = 11;
const over = (metal: RoofThings["metal"]): Covered => ({
  ...{ from: -130, to: 122 },
  bodies: SITS.map((x, i) => ({ x, up: [18, 14, 17, 17][i], wide: 25 })),
  hills: [
    ...SITS.flatMap((x) =>
      [-KNEES, KNEES].map((off) => ({
        ...{ x: x + off, y: 1, wide: 9.5, high: 10, tall: 7 },
      })),
    ),
    { x: 60, y: 2, wide: 11, high: 11, tall: 16 },
  ],
  lifted: { x: 98, wide: 13, by: 11 },
  peeps: [
    { art: metal.bell, x: 98, y: 9, turn: 16 },
    { art: metal.umbrella, x: 22, y: 0, turn: -58 },
  ],
});

/** Each breathes at its own pace, Mossloth the slowest. */
const PACES = { mossloth: 1.5, coilemur: 2.3, voltkit: 2.9 } as const;
/** Voltkit's snore lifts its hat a little, and lets it down again. */
const SNORE_TIPS = 2.2;
const snoreAt = (t: number) => Math.max(0, Math.sin((0.6 + t) * PACES.voltkit));
/** (Its flame clear of its back.) */
export const PYRANDA_SITS = { bends: [-22, -10, 10, 46, 78] } as const;
/** Pyranda's flame nods off, and starts up again. */
const nodsAt = (t: number) => Math.max(0, Math.sin(t * 2.4 - 0.5));

/** All of them, `t` seconds on; Pyranda's bubble `k` of its size. */
export const sleeping = (
  { hat, metal }: RoofThings,
  t = 0,
  bubble = 1,
): ReturnType<RoofShot["staged"]> => ({
  who: [
    {
      ...sleeper("mossloth", IN_ROW.mossloth, PACES.mossloth, 5, t),
      leaves: true,
    },
    {
      ...sleeper("coilemur", IN_ROW.coilemur, PACES.coilemur, 9, t),
      without: ["tail"],
      layer: 1,
    },
    {
      ...{
        ...sleeper("voltkit", IN_ROW.voltkit, PACES.voltkit, 12, t),
        layer: 2,
        mouth: "open",
      },
      arms: both({ upper: 46, fore: -108 }),
      before: [
        coilTail(HUGGED),
        stuckOn(HUGGED, [
          { art: metal.spoon, along: 0.9, off: [-6, 0], turn: -30 },
        ]),
        forearmsOver,
        hatOn(hat, -SNORE_TIPS * snoreAt(t)),
      ],
    },
    {
      ...{ id: "pyranda", facing: "down", sits: 1 },
      tail: {
        bends: PYRANDA_SITS.bends.map((turn, i) =>
          i < 3 ? turn : turn - 13 * (i - 2) * nodsAt(t),
        ),
        fire: 1 - 0.3 * nodsAt(t),
      },
      ...{
        at: { x: 7.13, y: Y, up: 0 },
        foot: HEM_LOW,
        legs: sittingLegsToUs(),
      },
      act(s) {
        alive(s, t, 1.6, t ? 0.8 : 0);
        s.shut(1);
      },
      before: bubble > 0 ? [sleepBubble(AT_ITS_NOSE, bubble)] : [],
    },
  ],
  things: [blanket({ x: 6.24, y: Y + 0.1, up: 0 }, over(metal))],
  box: {
    ...{ ...BOX_BY_NIGHT, up: 0 },
    seen: { view: { turn: -18, above: 7 } },
  },
});

export const ASLEEP_ON_TAIL: RoofShot = {
  shot: 47,
  lens: facing(6.3, 2.86, { y: Y, horizon: 400 }),
  state: { night: { ...BY_THE_FLAME, flame: 0.85, flameGlow: 0, rain: 0 } },
  staged: (ready) => sleeping(ready),
};
