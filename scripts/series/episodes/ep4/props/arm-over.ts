/** An arm that lies over what its owner holds: drawn once more on top, from
 *  its shoulder on its own torso; or only from where the thing begins, so
 *  that the arm the rig drew runs on over it without a seam. */
import { bendArm, type ArmPart } from "../../../engine/arms";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../../ep3/cast/roof-actors";

interface Over {
  /** Where the thing begins, in cm to the picture's right of its feet. */
  from?: number;
  /** A thing that goes up to its shoulder is under all of the arm: an arm that
   *  fades into its body there would let that thing's lines through. */
  solid?: boolean;
}
export const armOver =
  (part: ArmPart, { from, solid = false }: Over = {}): DrawsOn =>
  ({ c, studio, arms, p }) => {
    const pose = p.arms?.find(({ arm }) => arm === part);
    if (!pose) throw new Error(`${p.id}: no ${part} to lay over what it holds`);
    const arm = bendArm(studio, p, pose);
    const sleeve = studio.figures.lookOf(p.id)?.sleeve;
    c.save();
    if (from !== undefined) {
      c.beginPath();
      c.rect(p.x + (from * p.tall) / CM, 0, p.tall * 2, p.tall * 3);
      c.clip();
    }
    arms.draw(c, arm, {
      ...{ at: arm.at, lean: arm.lean, lies: "across", bare: !sleeve, sleeve },
      inked: solid,
    });
    c.restore();
  };
