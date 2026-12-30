/** The arms of somebody who leans on the lid of the box before it, from the
 *  front: whole, from their shoulders on their own torso to the mitts on the
 *  wood. The torso is behind the box and the arms are over both, so each is
 *  open at its shoulder, where the body's fur runs on into it: never a closed
 *  end or a line there. */
import { bendArm } from "../../../engine/arms";
import { isLeftOut } from "../../../engine/lay-arm";
import type { DrawsOn } from "../cast/roof-actors";

/** What a mitt and a forearm do to the light on the lid, in rig units. */
const SHADE = {
  ...{ color: "rgba(48, 20, 10, .5)", soft: 5, down: 1.6, wide: 0.9 },
} as const;

type On = Parameters<DrawsOn>[0];
const bentArms = ({ studio, p }: On) =>
  (p.arms ?? [])
    .filter(({ arm }) => !isLeftOut(studio, p.id, arm))
    .map((pose) => bendArm(studio, p, pose));

function layOn({ c, studio, arms, p }: On, bent: ReturnType<typeof bentArms>) {
  const size = studio.sizeOf(p);
  c.save();
  c.filter = `blur(${SHADE.soft}px)`;
  c.strokeStyle = SHADE.color;
  c.lineCap = "round";
  for (const { elbow, paw, wide } of bent) {
    c.lineWidth = wide * SHADE.wide;
    c.beginPath();
    c.moveTo((elbow.x + paw.x) / 2, (elbow.y + paw.y) / 2 + SHADE.down * size);
    c.lineTo(paw.x, paw.y + SHADE.down * size);
    c.stroke();
  }
  c.restore();
  for (const arm of bent)
    arms.draw(c, arm, {
      ...{ at: arm.at, lean: arm.lean, lies: "across", bare: true },
    });
}
export const armsOnLid: DrawsOn = (on) => layOn(on, bentArms(on));
