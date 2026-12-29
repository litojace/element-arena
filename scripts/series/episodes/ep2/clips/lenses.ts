/** Cameras that a clip stands somewhere: A from the front, B along the bench. */
import { END_EYE } from "../kitchen-map";
import { type Lens, type Place } from "../kitchen/lens";

interface Framed {
  focal: number;
  /** Where in the picture that place is. */
  on: { x: number; y: number };
}
const FRONT = { y: 11, up: 1.9 } as const;
export function fromFront(at: Place, { focal, on }: Framed): Lens {
  const eye = { x: at.x, ...FRONT };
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
