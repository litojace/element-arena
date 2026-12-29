/** Whether a scarf lies where it should: under the chin of a head that bows,
 *  and from the side over a near arm raised before its chest. For check-build.mts and an episode's own
 *  sheets. */
import type { Part } from "../../../apps/client/src/animation/assets";
import { along, liesOver, paintsAlone, type Look } from "./alone";
import { bendArm, placeOf, type ArmPose } from "./arms";
import { onItsTorso } from "./on-its-torso";
import { raisedUnderBand, wearsScarf } from "./past-the-shoulder";
import type { Armed } from "./resting";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Round the neck, in rig units: so far to each side, up and down. */
const LOOKS = { aside: 24, up: 24, down: 12 } as const;

const partOf = (studio: Studio, p: Placed, part: Part) =>
  paintsAlone(studio)(p, () => {
    studio.figures.drawOnly([part], { asPosed: true });
    studio.drawCell(p);
    studio.figures.drawAgain();
  });

/** The spots, a rig unit apart, where the scarf covers the head. `whole` is
 *  the figure as it is drawn. */
export function scarfOverChin(studio: Studio, p: Placed, whole: Look): number {
  const { figures } = studio;
  if (!wearsScarf(studio, p.id as Armed) || figures.facing(p.id) === "up")
    return 0;
  const scarf = partOf(studio, p, "scarf"),
    head = partOf(studio, p, "head"),
    neck = placeOf(studio, p, figures.joint(p.id, "head")),
    size = studio.sizeOf(p);
  let spots = 0;
  for (let dx = -LOOKS.aside; dx <= LOOKS.aside; dx++)
    for (let dy = -LOOKS.up; dy <= LOOKS.down; dy++) {
      const spot = { x: neck.x + dx * size, y: neck.y + dy * size };
      if (liesOver(scarf, spot, head, whole)) spots++;
    }
  return spots;
}
/** The spots along a raised near arm where it covers the scarf; none of one
 *  that hangs, which lies over the scarf's end on its chest. */
export function armOverScarf(
  studio: Studio,
  p: Placed,
  { pose, alone, whole }: { pose: ArmPose; alone: Look; whole: Look },
): number {
  const arm = bendArm(studio, p, pose);
  if (!onItsTorso(studio, p, pose) || raisedUnderBand(studio, p, arm) < 1)
    return 0;
  const scarf = partOf(studio, p, "scarf");
  return along([arm.from, arm.elbow, arm.paw], arm.wide / 2, 0).filter((spot) =>
    liesOver(alone, spot, scarf, whole),
  ).length;
}
