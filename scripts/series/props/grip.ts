/**
 * What makes a hand hold a rod it goes round: from behind, its fingertips come
 * over the top and lie on the upper part of it, toward us; in front, it ends as
 * a round knuckle there, its tips out of sight on the far side; and each has a
 * thin shadow where it touches the wood. (The Blender desk's pose, 30 Dec.)
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { BONES } from "../engine/skeleton";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { LIMB_FURS } from "./furs";
import { stretch } from "./one-line";
import { drawCreases } from "./paw-marks";

/** A rod that lies level: its upper and lower edge, in the place's units. */
export interface Rod {
  top: number;
  foot: number;
}
/** How dark a touch is, how soft, and how far it falls, in rig units. */
const TOUCH = { dark: 0.6, soft: 0.4, x: 0.8, y: 1.1 } as const;
const WIDE = 4000;

/** The shadow, on that rod alone, of a limb from `a` to `b`, `half` as wide. */
export function drawTouch(
  c: CanvasRenderingContext2D,
  { top, foot }: Rod,
  size: number,
  { a, b, half }: { a: Point; b: Point; half: number },
) {
  c.save();
  c.beginPath();
  c.rect(a.x - WIDE, top, 2 * WIDE, foot - top);
  c.clip();
  const { a: across, b: down } = c.getTransform();
  c.filter = `blur(${(TOUCH.soft * size * Math.hypot(across, down)).toFixed(1)}px)`;
  c.translate(TOUCH.x * size, TOUCH.y * size);
  c.fillStyle = `rgba(28,16,10,${TOUCH.dark})`;
  c.fill(stretch(a, half, b, half));
  c.restore();
}

/** How far down that rod the tips reach, of its thickness. */
const TIPS = 0.56;
/** Where they lie: from the paw's middle to theirs; and how wide a paw is. */
export function tipsOver(
  who: Armed,
  paw: Point,
  { top, foot }: Rod,
  size: number,
) {
  const half = BONES[who].half * BODY_ART_IN_RIG * size;
  return {
    ...{ a: paw, half },
    b: { x: paw.x, y: top + (foot - top) * TIPS - half },
  };
}
/** The end of a paw whose arm is behind that rod, over the top of it. */
export function drawTipsOver(
  c: CanvasRenderingContext2D,
  who: Armed,
  paw: Point,
  rod: Rod,
  size: number,
) {
  const unit = size * BODY_ART_IN_RIG,
    fur = LIMB_FURS[who].arm,
    { half } = BONES[who],
    long = (tipsOver(who, paw, rod, size).b.y - paw.y) / unit,
    shape = stretch({ x: 0, y: 0 }, half, { x: 0, y: long }, half);
  c.save();
  c.translate(paw.x, paw.y);
  c.scale(unit, unit);
  // Light on its knuckle; the tips turn down, away from it.
  const light = c.createLinearGradient(0, -half, 0, long + half);
  light.addColorStop(0, fur.tip);
  light.addColorStop(0.6, fur.tip);
  light.addColorStop(1, fur.middle);
  c.fillStyle = light;
  c.fill(shape);
  c.save();
  c.clip(shape);
  c.translate(0, long);
  drawCreases(c, fur, half);
  c.restore();
  c.strokeStyle = fur.ink;
  c.lineWidth = CHAMPION_OUTLINE;
  c.stroke(shape);
  c.restore();
}
