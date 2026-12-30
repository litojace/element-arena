/** The spark, before it moves: shot 27. Voltkit's lightning, Cindrake's head and
 *  the middle of the sack are on one straight line. */
import { both, SIDE } from "../../../engine/arm-poses";
import { FORMS } from "../../../engine/lip-shapes";
import type { SpokenMouth } from "../../../engine/lip-sync";
import type { TailPose } from "../../../engine/tail-chain";
import { poseIn } from "../cast/line-pose";
import { headDownOn } from "../cast/push-poses";
import { VOLTKIT_LINES } from "../cast/voltkit-poses";
import { skimming } from "../clips/lenses";
import { floor, type Spot } from "../kitchen-map";
import type { Place } from "../kitchen/lens";
import { posed } from "./posed";
import { PUSHED } from "./pushed";

/** Wide open and no smile in it: its corners are down, no teeth. */
export const SHOUTS_NO: SpokenMouth = {
  shape: "wide",
  form: { ...FORMS.wide, wide: 0.9, open: 11.5, teeth: 0, corners: -2.4 },
};
const VOLTKIT_SHOOTS: Spot = { x: 0.92, y: 1.95 };
/** Up behind its back and over its head. */
export const TAIL_CHARGED: TailPose = { bends: [4, 26, 70, 92, 96, 96] };
/** Cindrake's: up, clear of the friend behind it. */
export const OUT_OF_THE_WAY: TailPose = { bends: [24, 62, 88, 98, 100] };
const from = (x: number, up: number): Place => ({
  ...{ x: VOLTKIT_SHOOTS.x + x, y: VOLTKIT_SHOOTS.y, up },
});
/** Along that tail to the orb at its end, where the charge grows. */
export const SHOOTS_FROM: readonly Place[] = [
  ...[from(0.17, 0.16), from(0.29, 0.3), from(0.31, 0.45), from(0.25, 0.63)],
];
export const ORB_CHARGED = SHOOTS_FROM[SHOOTS_FROM.length - 1];

export const SPARK = [
  posed(27, {
    // (As near as sack, bolt and all three go in whole: its shut eyes are read.)
    lens: skimming(floor(0.1, 1.9), {
      ...{ focal: 2600, on: { x: 550, y: 1240 } },
    }),
    who: [
      { ...headDownOn(PUSHED[27]), tail: OUT_OF_THE_WAY },
      {
        ...{ id: "voltkit", at: floor(VOLTKIT_SHOOTS.x, VOLTKIT_SHOOTS.y) },
        ...{ ...poseIn(VOLTKIT_LINES, 27), tail: TAIL_CHARGED },
        ...{ mood: "worried", afraid: true, mouth: SHOUTS_NO },
        arms: both(SIDE.farReaches, SIDE.points),
      },
    ],
  }),
];
