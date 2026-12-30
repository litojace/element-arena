/** Shots 35 and 36: the one who didn't try has it. From here on the box stands
 *  in the exact middle of the lake, Mossloth at its right end. */
import { both } from "../../../engine/arm-poses";
import { mix } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { facing } from "../lake/views";
import { armOver } from "../props/arm-over";
import { REEDS_IN } from "../props/race-finds";
import { frostedBox } from "./box-stands";
import { ABOVE } from "./last-door";
import type { LakeShot } from "./shot";
import { walks } from "./walking";

/** Where the box comes to rest, and stays until the end. */
export const MIDDLE = { x: 26, y: -1.35 } as const;
export const HERE = { ...MIDDLE, up: 0 } as const;
/** Its near arm goes up and back, almost straight, the claws hung over the lid's
 *  end just right of the bow; the other arm on its belly. As the block-out
 *  measured it (block-out/scenes/ep4-asleep-on-the-box.json). */
export const CLAWS_OVER_THE_LID = {
  arms: both({ upper: -14, fore: 74 }, { upper: -128, fore: -132 }),
  before: [armOver("armR", { solid: true })],
};
/** Its head sinks forward, its eyes shut so far. */
export const dozes =
  (shut: number): Actor["act"] =>
  (s) => {
    s.shut(shut);
    bows(s, 12);
  };
/** Its back against the back half of the box's end. */
export const leaning = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "mossloth", facing: "right", leaves: true, sits: 1 },
  // (Drawn over that end, which it hides the back half of.)
  ...{ at: { x: MIDDLE.x + 0.55, y: MIDDLE.y - 0.14, up: 0 }, layer: 160 },
  mouth: "shut",
  ...CLAWS_OVER_THE_LID,
  ...more,
});
/** It has sunk forward along that end, `far` of the way (0 to 1), its claws off
 *  the lid: at 1 its moss hangs round the front corner, on the number's side. */
export const leaningSunk = (far: number, more: Partial<Actor> = {}): Actor =>
  leaning({
    at: {
      x: mix(MIDDLE.x + 0.55, MIDDLE.x + 0.38, far),
      y: mix(MIDDLE.y - 0.14, MIDDLE.y + 0.3, far),
      up: 0,
    },
    ...{ before: [], arms: both({ upper: 18, fore: 40 }) },
    act: (s) => {
      dozes(1)?.(s);
      leansBack(s, -7 * far);
      bows(s, 5 * far);
    },
    ...more,
  });

export const STOPPED_TRYING: readonly LakeShot[] = [
  {
    shot: 35,
    lens: facing(26.72, 2.7, { y: MIDDLE.y, feet: 1120, down: ABOVE }),
    staged: () => ({
      ...frostedBox({ ...HERE, seen: { view: { above: ABOVE } } }),
      who: [
        leaning({ act: dozes(0.5) }),
        {
          ...{
            id: "voltkit",
            facing: "left",
            tail: { bends: [-22, -4, 26, 70, 96] },
          },
          at: { x: MIDDLE.x + 1.42, y: MIDDLE.y, up: 0 },
          ...walks("voltkit", 0.5, "left"),
          arms: both({ upper: 6, fore: 14 }, { upper: 16, fore: 22 }),
          ...{ says: "wide", before: REEDS_IN.left },
          act: (s) => {
            leansBack(s, -9);
            bows(s, 5);
          },
        },
      ],
    }),
  },
  {
    // One claw in the rope, and the plank that will knock in sight.
    shot: 36,
    lens: facing(26.26, 1.5, { y: MIDDLE.y, feet: 1140, down: ABOVE }),
    staged: () => ({
      ...frostedBox({ ...HERE, seen: { view: { above: ABOVE, turn: 13 } } }),
      who: [leaning({ says: "half", act: dozes(0.5) })],
    }),
  },
];
