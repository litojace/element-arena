/** The cold open's camera, seen again in shot 10: Pyranda alone on black ice,
 *  its reflection under it. */
import { arm, FRONT } from "../../../engine/arm-poses";
import { TAILS } from "../../../engine/tail-poses";
import type { Actor } from "../../ep3/cast/roof-actors";
import { facing } from "../lake/views";
import type { LakeProps } from "../props/lake-props";

export const ALONE = { x: 8.1, y: 0, up: 0 } as const;
/** Down 15 degrees, so that all of its reflection and eight arms are seen. */
export const MIRROR = facing(ALONE.x, 2.08, { feet: 760, down: 15 });
export const EARS_LOW = { ears: 0.4 } as const;

export const seesEightArms = (
  { bag }: LakeProps,
  { mittUp = true } = {},
): Actor => ({
  ...{ id: "pyranda", facing: "down", at: ALONE },
  ...{ mood: "ashamed", gaze: "down", mouth: "small" },
  ...{ turned: EARS_LOW, tail: TAILS.stiff, hugs: bag.front },
  arms: [
    arm("armL", mittUp ? { upper: 78, fore: 122 } : FRONT.hangs),
    arm("armR", { upper: 46, fore: 8 }),
  ],
  // Its chin on its collar: it looks down.
  act: (s) => {
    s.p.head.y += 3.4;
  },
});
