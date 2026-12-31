/**
 * What every drawing that turns round (round-art.ts) is painted with: a shape on
 * its way between the game's front and side, soft fills, the outline, and where
 * something of the viewer's is while the pen is mirrored.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mix } from "../engine/time";
import {
  lineBetween,
  ovalBetween,
  type TurnedLine,
  type TurnedOval,
} from "../engine/turn-round";
import type { Look } from "./round-art";

export type Stops = readonly (readonly [at: number, color: string])[];

export type Pen = CanvasRenderingContext2D;
export const pathOf = (line: TurnedLine, k: number) =>
  new Path2D(lineBetween(line, k));
export function ovalOf(shape: TurnedOval, k: number) {
  const it = ovalBetween(shape, k),
    path = new Path2D();
  path.ellipse(it.x, it.y, it.rx, it.ry, 0, 0, Math.PI * 2);
  return { ...it, path };
}
function filled(gradient: CanvasGradient, stops: Stops) {
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}
export const ball = (c: Pen, x: number, y: number, r: number, stops: Stops) =>
  filled(c.createRadialGradient(x, y, 0, x, y, r), stops);
export const along = (
  c: Pen,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  stops: Stops,
) => filled(c.createLinearGradient(x1, y1, x2, y2), stops);
/** Fur or light that thins to nothing: `much` of it in the middle. */
export const glow = (color: string, much: number, half: number): Stops => {
  const at = (alpha: number) =>
    color +
    Math.round(alpha * 255)
      .toString(16)
      .padStart(2, "0");
  return [
    [0, at(much)],
    [0.5, at(half)],
    [1, at(0)],
  ];
};
export function drawInk(
  c: Pen,
  path: Path2D,
  ink: string,
  wide: number = CHAMPION_OUTLINE,
) {
  c.strokeStyle = ink;
  c.lineWidth = wide;
  c.lineJoin = c.lineCap = "round";
  c.stroke(path);
}
/** `front` as the viewer sees it, with the pen mirrored or not; `side` goes
 *  with the pen. */
export const seen = ({ k, mirrored }: Look, front: number, side: number) =>
  mix(mirrored ? 200 - front : front, side, k);
/** The same of something that is so far off the middle of its own shape. */
export const leaning = ({ k, mirrored }: Look, front: number, side: number) =>
  mix(mirrored ? -front : front, side, k);
/** Its head is drawn a size larger than the shapes here, and from the side a
 *  little longer. */
export function inItsHead(c: Pen, { k }: Look, draw: () => void) {
  c.save();
  c.translate(100, 0);
  c.scale(mix(1, 1.08, k), 1);
  c.translate(-100, 0);
  c.transform(1.17, 0, 0, 1.17, -17, -20.06);
  draw();
  c.restore();
}
