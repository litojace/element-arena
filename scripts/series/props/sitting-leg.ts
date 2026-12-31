/**
 * The leg of one who sits, seen from the side (HANDOVER.md, "Sitting"): the
 * thigh lies on the ground from the hip on, the calf is hardly longer, the
 * game's big short foot stands on its heel at the end, its toes up. The near
 * one grows out of its body's side: no line at the hip, and the body's own fur
 * over it, so the belly's patch ends behind the thigh.
 *
 * Drawn in the body's own art units, from the hip's joint down on the ground:
 * `x` ahead, `y` down.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { DOWN_FROM_HIP, HIP_FURS, LIMB_FURS } from "./furs";

/** The hip's joint over the ground, and how far ahead of it the ankle and the
 *  sole are. */
export const SEATED_LEG = { hip: 10, ankle: 19.5, sole: 31 } as const;

/** Over the thigh, and its dip before the foot; the foot; and home along the
 *  ground. */
const THIGH = "C2 -18.6 9 -19.4 14 -16.6",
  FOOT = "C13 -23 16.4 -28.4 22.4 -28.4C29 -28.4 32.2 -23 31.8 -15.6",
  HEEL = "C31.4 -7 30 0 22.6 0",
  UNDER = "L-5 0";
const FILL = new Path2D(`M-5 -13${THIGH}${FOOT}${HEEL}${UNDER}Z`);
/** The near one's line has its full weight from here; before it, it swells
 *  from nothing at the back of the hip. */
const LINE = new Path2D(`M4 -18.1C7.6 -18.8 11 -18 14 -16.6${FOOT}${HEEL}`);
/** Under a hem it comes out at the top of the foot. */
const LINE_PAST_HEM = new Path2D(
  `M22.4 -28.4C29 -28.4 32.2 -23 31.8 -15.6${HEEL}`,
);
const SWELL = new Path2D(
  "M-12.6 -7.4C-9.8 -12.6 -4 -17.4 4.2 -18.94L4 -17.26C-2.8 -16 -8.6 -12.4 -12.6 -7.4Z",
);
/** Along the ground the body's own line turns into the leg's, between here. */
const JOINS = { from: -13, to: -6 } as const;
const SOLE_LINE = new Path2D(`M22.6 0L${JOINS.from} 0`);
/** Where the foot leaves the leg: a short fold. */
const FOLD = new Path2D("M14 -16.6C14 -14.4 14.6 -12.8 15.8 -11.6");
const TOES = new Path2D("M19.4 -29.6l-1.2 6.4M26 -28.8l-1.4 6.4");
/** With a hem over the near shin: both of them out past it. */
const TOES_PAST_HEM = new Path2D("M23 -29.6l-1.6 11.4M28.6 -28.2l-1.6 11.4");
/** Its body's own fur at the hip turns to the foot's round the ankle: so far
 *  from the middle of the foot it is all the foot's, and all the body's. */
const FUR = { x: 25, y: -13, foot: 6.5, body: 22 } as const;
/** So far under the hip, in rig units, in the leg's own. */
const inLeg = (down: number) => down / BODY_ART_IN_RIG - SEATED_LEG.hip - SINKS;
/** Its line on the ground lies in the bottom's own. */
const SINKS = -0.25;
/** How much darker the far one is. */
const FAR_SHADE = 0.1;

export interface SittingLeg {
  who: Armed;
  /** The hip's joint, in the place's units, and those a rig unit. */
  hip: Point;
  size: number;
  /** The way it faces, 1 to the picture's right. */
  ahead: 1 | -1;
  /** Over its own body; the far one is under it. */
  near: boolean;
  /** An arm lies over where its line begins: none of that comes out behind. */
  covered?: boolean;
  /** A coat's hem lies over its shin: the fold there is out of sight. */
  underHem?: boolean;
}
/** Where the line over its thigh has its full weight, in the place's units. */
export const thighBegins = ({
  hip,
  size,
  ahead,
}: Pick<SittingLeg, "hip" | "size" | "ahead">): Point => ({
  x: hip.x + 4 * ahead * size * BODY_ART_IN_RIG,
  y: hip.y + (SEATED_LEG.hip + SINKS - 18.1) * size * BODY_ART_IN_RIG,
});
export function drawSittingLeg(c: CanvasRenderingContext2D, leg: SittingLeg) {
  const { who, hip, size, ahead, near } = leg,
    fur = LIMB_FURS[who].leg,
    unit = size * BODY_ART_IN_RIG;
  c.save();
  c.translate(hip.x, hip.y);
  c.scale(unit * ahead, unit);
  c.translate(0, SEATED_LEG.hip + SINKS);
  // Its body's own fur, solid; over it the foot's, from nothing at the hip.
  const [high, low] = [DOWN_FROM_HIP[0], DOWN_FROM_HIP[2]],
    hipsFur = c.createLinearGradient(0, inLeg(high), 0, inLeg(low));
  HIP_FURS[who].forEach((color, i) =>
    hipsFur.addColorStop((DOWN_FROM_HIP[i] - high) / (low - high), color),
  );
  c.fillStyle = hipsFur;
  c.fill(FILL);
  const coat = c.createRadialGradient(
    ...([FUR.x, FUR.y, FUR.foot, FUR.x, FUR.y, FUR.body] as const),
  );
  coat.addColorStop(0, fur.tip);
  coat.addColorStop(0.42, fur.middle);
  coat.addColorStop(1, `${fur.middle}00`);
  c.fillStyle = coat;
  c.fill(FILL);
  // Less light under the heel, and on the far one.
  const shade = c.createRadialGradient(24, 6, 4, 24, 6, 19);
  shade.addColorStop(0, `${fur.ink}38`);
  shade.addColorStop(1, `${fur.ink}00`);
  c.save();
  c.clip(FILL);
  c.fillStyle = shade;
  c.fillRect(-6, -30, 60, 40);
  if (!near) {
    c.globalAlpha = FAR_SHADE;
    c.fillStyle = fur.ink;
    c.fill(FILL);
  }
  c.restore();
  c.strokeStyle = c.fillStyle = fur.ink;
  c.lineWidth = CHAMPION_OUTLINE;
  c.lineJoin = c.lineCap = "round";
  c.save();
  c.clip(FILL);
  c.globalAlpha = 0.6;
  c.lineWidth = 1.9;
  c.stroke(leg.underHem ? TOES_PAST_HEM : TOES);
  if (!leg.underHem) c.stroke(FOLD);
  c.restore();
  c.stroke(leg.underHem ? LINE_PAST_HEM : LINE);
  const joins = c.createLinearGradient(JOINS.from, 0, JOINS.to, 0);
  joins.addColorStop(0, `${fur.ink}00`);
  joins.addColorStop(1, fur.ink);
  c.strokeStyle = joins;
  c.stroke(SOLE_LINE);
  if (near && !leg.covered && !leg.underHem) c.fill(SWELL);
  c.restore();
}
