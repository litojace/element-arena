// A battery half, + or −, as a raider or a twin carries it: by its shape
// alone (a button on top, or a flat steel foot) as much as by its color.
import { clamp, overshoot, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { bow } from "../kit/round";
import { STORM } from "./palette";
import { OVER_ALL } from "./twins";

/** Snapped together, or done with (as the marks of today). */
export const DONE = 0x8de8cf;
/** What each picture is. */
export const HALF = {
  plus: "battery-0",
  minus: "battery-1",
  whole: "battery-2",
};
/** From the middle of a whole one to the middle of each half, as painted (px). */
export const HALF_OFF = 13.4;
export const halfOf = (sign: number) => (sign > 0 ? HALF.plus : HALF.minus);
export const signColor = (sign: number) =>
  sign > 0 ? STORM.gold[2] : STORM.blue[2];

/** The time left, round something: from the top, the way a clock goes. */
export function countdown(
  stage: Stage,
  x: number,
  y: number,
  r: number,
  left: number,
  color: number,
) {
  const g = stage.fx.solid,
    share = clamp(left);
  if (share <= 0) return;
  for (const [width, ink, alpha] of [
    [8, STORM.line, 0.75],
    [4.4, color, 1],
  ]) {
    g.lineStyle(width, ink, alpha);
    bow(g, x, y, r, -TAU / 4, -TAU / 4 + share * TAU);
  }
}
export function drawCheck(stage: Stage, x: number, y: number, size = 1) {
  const g = stage.fx.solid,
    points = [
      { x: x - 9 * size, y },
      { x: x - 2 * size, y: y + 7 * size },
      { x: x + 10 * size, y: y - 8 * size },
    ];
  g.lineStyle(9 * size, STORM.line, 0.9).strokePoints(points);
  g.lineStyle(4.6 * size, DONE, 1).strokePoints(points);
}
/** One held at (x, y) over everybody, `age` seconds after it came. */
export function drawBattery(
  stage: Stage,
  name: string,
  x: number,
  y: number,
  { scale = 1, age = 9, alpha = 1, turn = 0 } = {},
) {
  stage.put(name, x, y, 0, {
    scale: scale * (stage.calm ? 1 : overshoot(clamp(age / 0.22))),
    alpha: alpha * smooth(age / 0.08),
    turn,
    depth: OVER_ALL,
    clear: true,
  });
}
