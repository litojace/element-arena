/**
 * The kitchen's camera: where a place in the room (kitchen-map.ts) lands in
 * the picture. One room, seen from anywhere, so that no two shots disagree.
 */
import { FRAME } from "../../../engine/camera";
import type { Spot } from "../kitchen-map";

/** A spot, and how high over the floor. */
export interface Place extends Spot {
  up: number;
}
export interface Lens {
  eye: Place;
  /** At the back wall, or along the bench to the oven. */
  looks: "wall" | "oven";
  /** Pixels a unit is long, one unit away. */
  focal: number;
  /** Where in the picture the eye's own height and side are. */
  middle: { x: number; y: number };
}
/** A place times its distance: what perspective-true drawing wants. */
export interface Seen {
  x: number;
  y: number;
  far: number;
}
export function seen(lens: Lens, { x, y, up }: Place): Seen {
  const { eye, focal, middle } = lens;
  const far = lens.looks === "wall" ? eye.y - y : eye.x - x,
    side = lens.looks === "wall" ? x - eye.x : eye.y - y;
  return {
    x: middle.x * far + focal * side,
    y: middle.y * far + focal * (eye.up - up),
    far,
  };
}
/** Where it lands, and how many pixels a unit is there. */
export function lands(lens: Lens, place: Place) {
  const { x, y, far } = seen(lens, place);
  return { x: x / far, y: y / far, size: lens.focal / far, far };
}
/** How much higher in the picture the same height is `away` units behind a
 *  place, in units there. */
export function higherBehind(lens: Lens, at: Place, away: number) {
  const here = lands(lens, at),
    behind =
      lens.looks === "wall"
        ? { ...at, y: at.y - away }
        : { ...at, x: at.x - away };
  return (here.y - lands(lens, behind).y) / here.size;
}
/** Side to side, square to the lens: how a flat drawing faces it. */
export const across = ({ looks }: Lens): Spot =>
  looks === "wall" ? { x: 1, y: 0 } : { x: 0, y: -1 };

/** The same view, `frames` pictures further right: for one wide picture. */
export const panned = (lens: Lens, frames: number): Lens => ({
  ...lens,
  middle: { x: lens.middle.x - frames * FRAME.width, y: lens.middle.y },
});
