/**
 * Whether an arm that reaches over a lid has its line there: past that edge
 * nothing of its own body is beside it, so its outline may end nowhere in the
 * open. And whether it leaves the scarf over its shoulder as that hangs. The
 * figure is drawn alone, a plain sheet in the lid's stead. (Cut 8f had neither
 * at 0:50.6, when the lid came up to the scarf; for measure-order.ts.)
 */
import type { Arms } from "../props/arms";
import { LIMB_FURS } from "../props/furs";
import { isNear, rgbOf, type paintsAlone } from "./alone";
import { bendArm, type ArmPose, type Point } from "./arms";
import { clipToThing, heightOn } from "./edge";
import { drawArmsOver, drawFigure } from "./figure";
import { wearsScarf } from "./past-the-shoulder";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** No color of anybody's. */
const SHEET = "#ff00ff",
  FAR = 4000;
/** How near a color is that sheet's, or the ink's. */
const SAME = 40,
  INKY = 70;
/** Out from its middle, so far past its edge and in such steps; and so near the
 *  lid its line is, all in rig units. */
const LINE = { past: 1.6, step: 0.1, meets: 0.6 } as const;
/** Steps along the arm. */
const STEPS = 40;
/** The scarf is looked at this finely, in rig units, so far round a shoulder. */
const SCARF = { step: 0.5, round: 14, changed: 60 } as const;

export interface PastEdge {
  /** Places where its fur meets the lid with no line between. */
  bare: number;
  /** Spots of the scarf that the arm, drawn over the lid, has blurred. */
  smeared: number;
}
export function measurePastEdge(
  studio: Studio,
  arms: Arms,
  picture: ReturnType<typeof paintsAlone>,
  p: Placed,
  pose: ArmPose & { overEdge: NonNullable<ArmPose["overEdge"]> },
): PastEdge {
  const { c, figures } = studio,
    { overEdge: edge } = pose,
    arm = bendArm(studio, p, pose);
  const beforeLid = () => {
    drawFigure(studio, arms, p);
    c.save();
    clipToThing(c, edge);
    c.fillStyle = SHEET;
    c.fillRect(p.x - FAR, p.y - FAR, 2 * FAR, 2 * FAR);
    c.restore();
  };
  const before = picture(p, beforeLid),
    whole = picture(p, () => {
      beforeLid();
      drawArmsOver(studio, arms, p);
    });
  const sheet = rgbOf(SHEET),
    ink = rgbOf(LIMB_FURS[arm.who].arm.ink),
    isPast = ({ x, y }: Point) => y > heightOn(edge, x);
  /** Straight out from its middle: whether its fur meets the lid bare. */
  const meetsBare = (middle: Point, out: Point) => {
    const far = arm.wide / 2 + LINE.past * arm.size;
    let inkedAt = -Infinity;
    for (let at = 0; at <= far; at += LINE.step * arm.size) {
      const now = whole({ x: middle.x + out.x * at, y: middle.y + out.y * at });
      if (!now) return false;
      // (From the ink to the lid it goes through a color of neither.)
      if (isNear(now, sheet, SAME)) return at - inkedAt > LINE.meets * arm.size;
      if (isNear(now, ink, INKY)) inkedAt = at;
    }
    return false;
  };
  let bare = 0;
  const joints = [arm.from, arm.elbow, arm.paw];
  joints.slice(1).forEach((end, i) => {
    const root = joints[i],
      x = end.x - root.x,
      y = end.y - root.y,
      long = Math.hypot(x, y) || 1;
    for (let step = 0; step < STEPS; step++) {
      const k = step / STEPS,
        middle = { x: root.x + x * k, y: root.y + y * k };
      if (!isPast(middle)) continue;
      for (const side of [-1, 1])
        if (meetsBare(middle, { x: (-y / long) * side, y: (x / long) * side }))
          bare++;
    }
  });
  return { bare, smeared: wearsScarf(arm.who) ? smearedScarf() : 0 };

  function smearedScarf() {
    const scarf = picture(p, () => {
      figures.drawOnly(["scarf"], { asPosed: true });
      studio.drawCell(p);
      figures.drawAgain();
    });
    const by = SCARF.step * arm.size,
      round = SCARF.round * arm.size;
    let smeared = 0;
    for (let x = arm.from.x - round; x <= arm.from.x + round; x += by)
      for (let y = arm.from.y - round; y <= arm.from.y + round; y += by) {
        const spot = { x, y },
          [its, was, now] = [scarf(spot), before(spot), whole(spot)];
        if (!its || !was || !now || its[3] < 255 || isPast(spot)) continue;
        // (Seen there before the arm went over the lid, and not after.)
        if (isNear(was, its, SAME) && !isNear(now, was, SCARF.changed))
          smeared++;
      }
    return smeared;
  }
}
