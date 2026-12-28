/**
 * The near arm lies over everything its body wears, but its shoulder is tucked
 * under the cheek and the scarf's band. So it is drawn on the body first, under
 * those, and then once more over them, past the shoulder: from the elbow on
 * wherever it goes, and, from the side, of one with a scarf, all that is below
 * its band. (From the front the scarf hangs before the arms; figure.ts.)
 */
import type { BentArm, Point } from "./arms";
import type { Armed } from "./resting";
import type { Placed } from "./stage";
import type { Studio } from "./studio";
import { mix } from "./time";

/** Where that band ends from the side, from the shoulder's joint down, in rig
 *  units. */
const BAND: Partial<Record<Armed, number>> = { voltkit: 0.8 };
export const wearsScarf = (who: Armed) => BAND[who] !== undefined;
/** Beyond any picture, in rig units. */
const FAR = 400;

/** All of the picture on the far side of `at`, the way `way` goes. */
function halfPlane(path: Path2D, at: Point, way: Point, far: number) {
  const long = Math.hypot(way.x, way.y) || 1,
    x = (way.x / long) * far,
    y = (way.y / long) * far;
  path.moveTo(at.x + y, at.y - x);
  path.lineTo(at.x + y + x, at.y - x + y);
  path.lineTo(at.x - y + x, at.y + x + y);
  path.lineTo(at.x - y, at.y + x);
  path.closePath();
}
/** Over other things than its own body, from here on its upper arm, 0 at the
 *  shoulder and 1 at the elbow. */
const OVER_THINGS = 0.35;
export function clipPastShoulder(
  studio: Studio,
  p: Placed,
  arm: BentArm,
  overThings: boolean,
) {
  const { figures, c } = studio,
    { turn } = figures.joint(p.id, "body"),
    lean = turn + (p.turn ?? 0),
    down = { x: -Math.sin(lean), y: Math.cos(lean) },
    far = FAR * arm.size,
    band = figures.facing(p.id) === "down" ? undefined : BAND[arm.who];
  const past = new Path2D();
  if (band !== undefined) {
    const drop = band * arm.size;
    halfPlane(
      past,
      { x: arm.from.x + down.x * drop, y: arm.from.y + down.y * drop },
      down,
      far,
    );
  }
  const { from, elbow, paw } = arm;
  if (overThings)
    halfPlane(
      past,
      {
        x: mix(from.x, elbow.x, OVER_THINGS),
        y: mix(from.y, elbow.y, OVER_THINGS),
      },
      { x: elbow.x - from.x, y: elbow.y - from.y },
      far,
    );
  halfPlane(past, elbow, { x: paw.x - from.x, y: paw.y - from.y }, far);
  c.clip(past);
}
