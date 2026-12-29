/** The bell's cord, in the mitt that rang it. */
import type { ArmPart } from "../../../engine/arms";
import { bendArm } from "../../../engine/arms";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { onSheet, type OnSheet } from "../../ep3/props/on-sheet";
import { drawCord } from "../lake/lone-door";

/** `bell`: where the cord leaves it, in cm from whoever holds it. Behind them:
 *  the mitt is over its end. It hangs straight down, clear of the face, and
 *  comes back to the mitt. */
export const holdsCord =
  (hand: ArmPart, bell: OnSheet): DrawsOn =>
  ({ c, studio, p }) => {
    const pose = p.arms?.find(({ arm }) => arm === hand);
    if (!pose) throw new Error(`${p.id}: no ${hand} to hold the bell's cord`);
    const { paw } = bendArm(studio, p, pose),
      [x, y] = onSheet(p, bell),
      cm = p.tall / CM,
      cord = new Path2D(),
      from = { x: (x - paw.x) / cm, y: (y - paw.y) / cm };
    cord.moveTo(from.x, from.y);
    cord.bezierCurveTo(from.x + 1, from.y * 0.4, from.x + 1, 9, 0, 0);
    // What is left of it hangs down from the mitt.
    cord.quadraticCurveTo(-3, 4, -2.4, 12);
    c.save();
    c.translate(paw.x, paw.y);
    c.scale(cm, cm);
    drawCord(c, cord);
    c.restore();
  };
