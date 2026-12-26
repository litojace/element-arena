/**
 * An hour's colour over what is painted by day: multiplied over it, from the
 * top of the frame down. One evening and one night for every place and
 * thing, so that two pages of the same hour agree.
 */
import { FRAME } from "../vale-frame";
import { css, mix, type Ctx, type RGB } from "./brush";

/** The late sun, from the west. */
export const LATE_WASH: readonly [RGB, RGB] = [
  [255, 208, 156],
  [214, 146, 124],
];

export const NIGHT_WASH: readonly [RGB, RGB] = [
  [96, 122, 188],
  [60, 78, 138],
];

/** Lays a colour over the whole frame, multiplied, from its top to its foot. */
export function washOver(c: Ctx, [top, foot]: readonly [RGB, RGB]) {
  c.save();
  c.globalCompositeOperation = "multiply";
  const g = c.createLinearGradient(0, 0, 0, FRAME.h);
  g.addColorStop(0, css(top));
  g.addColorStop(1, css(foot));
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  c.restore();
}

/**
 * The same over a thing's own picture, `at` of the way down the frame:
 * only what is painted takes the colour, the clear around it stays clear.
 */
export function washThing(
  c: Ctx,
  [top, foot]: readonly [RGB, RGB],
  at: number,
) {
  const painted = document.createElement("canvas");
  painted.width = c.canvas.width;
  painted.height = c.canvas.height;
  painted.getContext("2d")!.drawImage(c.canvas, 0, 0);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = css(mix(top, foot, at));
  c.fillRect(0, 0, painted.width, painted.height);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(painted, 0, 0);
  c.restore();
}
