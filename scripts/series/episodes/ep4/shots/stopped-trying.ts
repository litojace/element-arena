/** Shots 35 and 36: the one who didn't try has it. From here on the box stands
 *  in the exact middle of the lake, Mossloth at its right end. */
import { arm, both } from "../../../engine/arm-poses";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../../ep3/cast/roof-actors";
import { facing } from "../lake/views";
import { REEDS_IN } from "../props/race-finds";
import { boxStands } from "./box-stands";
import { ABOVE } from "./last-door";
import type { LakeShot } from "./shot";
import { walks } from "./walking";

const MIDDLE = { x: 26, y: -1.35 } as const;
const HERE = { ...MIDDLE, up: 0 } as const;
/** Its near claw behind it, hooked in the rope round the box. */
const CLAW_IN_THE_ROPE = [
  arm("armL", { upper: -14, fore: 74 }),
  arm("armR", { upper: -80, fore: -94 }),
];
/** Against the back half of its end: a little further from us than the box. */
const leaning = (more: Partial<Actor> = {}): Actor => ({
  ...{ id: "mossloth", facing: "right", leaves: true, sits: 1 },
  // (Drawn over that end, which it hides the back half of.)
  ...{ at: { x: MIDDLE.x + 0.51, y: MIDDLE.y - 0.14, up: 0 }, layer: 160 },
  mouth: "shut",
  arms: CLAW_IN_THE_ROPE,
  ...more,
});

export const STOPPED_TRYING: readonly LakeShot[] = [
  {
    shot: 35,
    lens: facing(26.72, 2.7, { y: MIDDLE.y, feet: 1120, down: ABOVE }),
    staged: () => ({
      ...boxStands({ ...HERE, seen: { view: { above: ABOVE } } }),
      who: [
        leaning({ act: (s) => s.shut(0.5) }),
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
      ...boxStands({ ...HERE, seen: { view: { above: ABOVE, turn: 20 } } }),
      who: [leaning({ says: "half", act: (s) => s.shut(0.5) })],
    }),
  },
];
