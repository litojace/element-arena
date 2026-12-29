/** Shot 47, the laugh: all of them asleep under one blanket, Voltkit with the
 *  tail in its arms, and Pyranda bolt upright on guard, eyes shut. */
import { both } from "../../../engine/arm-poses";
import { asleep, seated } from "../../../engine/acting";
import { layArm } from "../../../engine/lay-arm";
import { sittingLegsToUs } from "../../../engine/legs";
import { tilts } from "../../ep2/cast/leaning";
import type { Actor, DrawsOn } from "../cast/roof-actors";
import { blanket } from "../props/blanket";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { onItsHead } from "../props/on-sheet";
import { sleepBubble } from "../props/sleep-bubble";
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
): Actor => ({
  ...{ id, facing: "down", at: { x, y: Y, up: 0 }, sits: 1 },
  legs: sittingLegsToUs(),
  act(s) {
    asleep(s, id, 0.6, pace);
    tilts(s, tilt);
  },
});
/** Coilemur's, from its back round before Voltkit's chest: on Voltkit's own
 *  sheet, its forearms over it. */
const HUGGED: CoilTail = {
  root: { x: -54, up: 10 },
  spine: [
    [0, 0, 8],
    [36, 0, 9.4],
    [72, -6, 10],
    [106, -13, 10.4],
    [140, -20, 10.4],
    [166, -38, 10],
    [174, -64, 9.6],
  ],
  turns: 10,
};
const forearmsOver: DrawsOn = ({ studio, arms, p }) => {
  for (const pose of p.arms ?? [])
    layArm(studio, arms, p, pose, { only: "forearm" });
};

export const ASLEEP_ON_TAIL: RoofShot = {
  shot: 47,
  lens: facing(6.2, 3.25, { y: Y, horizon: 580 }),
  state: { night: { ...BY_THE_FLAME, flame: 0.85, flameGlow: 0, rain: 0 } },
  staged: ({ hat, metal }) => ({
    who: [
      { ...sleeper("mossloth", 5.01, 0.8, 5), leaves: true },
      { ...sleeper("coilemur", 6.08, 1.2, -9), noTail: true, layer: 1 },
      {
        ...{ ...sleeper("voltkit", 6.67, 1.4, -12), layer: 2, mouth: "open" },
        arms: both({ upper: 46, fore: -108 }),
        before: [
          coilTail(HUGGED),
          stuckOn(HUGGED, [
            { art: metal.spoon, along: 0.9, off: [6, 0], turn: 30 },
          ]),
          forearmsOver,
          onItsHead(hat, { x: 3, up: 28, size: 0.5, turn: 12 }),
        ],
      },
      {
        ...{ id: "pyranda", facing: "down", sits: 1 },
        ...{ at: { x: 7.38, y: Y, up: 0 }, legs: sittingLegsToUs() },
        act(s) {
          seated(s, "pyranda");
          s.shut(1);
        },
        before: [sleepBubble({ x: 1.5, up: 1 })],
      },
    ],
    things: [
      blanket(
        { x: 6.2, y: Y + 0.12, up: 0 },
        {
          edge: [
            [-146, 5],
            [-122, 19],
            [-92, 13],
            [-50, 11],
            [-18, 19],
            [12, 11],
            [42, 14],
            [78, 8],
            [114, 13],
            [140, 3],
          ],
        },
      ),
    ],
    box: { x: 5.57, y: Y + 0.3, up: 0 },
  }),
};
