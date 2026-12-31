import type { Fabric } from "../../fabric";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArm,
} from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";

/** A raincoat's sleeve: wide, and wider to its end, turned back once there. */
export interface CoatSleeve {
  cloth: Fabric;
  ink: string;
  /** The cloth of the turned cuff, if not the coat's own. */
  turned?: Fabric;
}
export const coatSleeve = ({
  cloth,
  ink,
  turned = cloth,
}: CoatSleeve): SleeveCut => ({
  fabric: cloth,
  ink,
  ease: [3, 4.4, 5.6],
  cuff: { fabric: turned, share: 0.2, line: turned.light },
  crush: 0.4,
});
interface Hanging {
  front: SleevedArm;
  left?: SleevedArm;
  side: SleevedArm;
  far?: SleevedArm;
}
/** Both arms hanging, the sleeves `long` of the way down them. */
export const sleevesHanging = (
  sleeve: CoatSleeve,
  { front, left, side, far }: Hanging,
  long: number,
) =>
  pairOfSleeves(coatSleeve(sleeve), {
    front: endingAt(front, long),
    left: left && endingAt(left, long),
    near: endingAt(side, long),
    far: far && endingAt(far, long),
  });
