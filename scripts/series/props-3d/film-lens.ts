/** Something fixed in a film's room as one of its lenses sees it (episodes'
 *  kitchen/lens.ts, told here by its shape): the view to draw it with, where
 *  its middle comes in the picture and how large. */
import type { View } from "./engine/view";

/** Along a room, toward us, and over its floor; 1 is a champion's height. */
export interface Place {
  x: number;
  y: number;
  up: number;
}
export interface FilmLens {
  eye: Place;
  /** At the room's back wall, or along it, toward smaller x. */
  looks: "wall" | "oven";
  /** Pixels a unit is long, one unit away. */
  focal: number;
  /** Where in the picture the eye's own height and side are. */
  middle: { x: number; y: number };
}
export interface InPicture {
  view: View;
  /** Of its middle, in pixels; and pixels to one of its cm there. */
  x: number;
  y: number;
  dense: number;
}
/** Its middle stands at `at`; its front looks at us (0), or turned so many
 *  degrees to the room's right (90: along the room, to larger x). */
export function throughLens(
  { eye, looks, focal, middle }: FilmLens,
  at: Place,
  front = 0,
): InPicture {
  const [far, side] =
    looks === "wall"
      ? [eye.y - at.y, at.x - eye.x]
      : [eye.x - at.x, eye.y - at.y];
  if (far <= 0)
    throw new Error(
      `${at.x}, ${at.y} is behind the eye at ${eye.x}, ${eye.y} (${looks})`,
    );
  return {
    view: {
      roll: front - (looks === "wall" ? 0 : 90),
      eye: [-100 * side, 100 * (eye.up - at.up), 100 * far],
    },
    x: middle.x + (focal * side) / far,
    y: middle.y + (focal * (eye.up - at.up)) / far,
    dense: focal / far / 100,
  };
}
