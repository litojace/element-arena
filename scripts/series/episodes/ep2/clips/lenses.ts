/** Cameras that a clip stands somewhere: A from the front, B along the bench. */
import { END_EYE } from "../kitchen-map";
import { type Lens, type Place } from "../kitchen/lens";

interface Framed {
  focal: number;
  /** Where in the picture that place is. */
  on: { x: number; y: number };
}
const FRONT = { y: 11, up: 1.9 } as const,
  /** Nearer and higher: the floor before somebody's feet opens up. */
  HIGH = { y: 7.5, up: 3.4 } as const;
export const fromFront = (at: Place, framed: Framed) =>
  atTheWall(at, framed, FRONT);
export const lookingDown = (at: Place, framed: Framed) =>
  atTheWall(at, framed, HIGH);
function atTheWall(
  at: Place,
  { focal, on }: Framed,
  stands: { y: number; up: number },
): Lens {
  const eye = { x: at.x, ...stands };
  return {
    ...{ eye, looks: "wall", focal },
    middle: {
      x: on.x,
      y: on.y - ((eye.up - at.up) * focal) / (eye.y - at.y),
    },
  };
}
export function alongBench(at: Place, { focal, on }: Framed): Lens {
  const away = END_EYE.x - at.x;
  return {
    ...{ eye: END_EYE, looks: "oven", focal },
    middle: {
      x: on.x - ((END_EYE.y - at.y) * focal) / away,
      y: on.y - ((END_EYE.up - at.up) * focal) / away,
    },
  };
}
