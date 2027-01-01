/** Cameras that a clip stands somewhere: A from the front, B along the bench. */
import { END_EYE } from "../kitchen-map";
import { type Lens, type Place } from "../kitchen/lens";

interface Framed {
  /** From the front, the eye stands so far to the right of it: the oven's
   *  mouth, which looks that way, opens up. Along the bench, so much nearer to
   *  us: the bench's front is seen. */
  aside?: number;
  focal: number;
  /** How high the eye is, where a shot wants another height than usual. */
  up?: number;
  /** Where in the picture that place is. */
  on: { x: number; y: number };
}
const FRONT = { y: 11, up: 1.9 } as const,
  /** Nearer and higher: the floor before somebody's feet opens up. */
  HIGH = { y: 7.5, up: 3.4 } as const;
/** Nearly on the bench's top: what slides along it comes big. */
const LOW = { y: 8, up: 0.85 } as const;
export const skimming = (at: Place, framed: Framed) =>
  atTheWall(at, framed, LOW);
export const fromFront = (at: Place, framed: Framed) =>
  atTheWall(at, framed, FRONT);
export const lookingDown = (at: Place, framed: Framed) =>
  atTheWall(at, framed, HIGH);
function atTheWall(
  at: Place,
  { focal, on, aside = 0, up }: Framed,
  stands: { y: number; up: number },
): Lens {
  const eye = { x: at.x + aside, y: stands.y, up: up ?? stands.up };
  return {
    ...{ eye, looks: "wall", focal },
    middle: {
      x: on.x + (aside * focal) / (eye.y - at.y),
      y: on.y - ((eye.up - at.up) * focal) / (eye.y - at.y),
    },
  };
}
export const alongBench = (
  at: Place,
  { aside = 0, up = END_EYE.up, ...framed }: Framed,
): Lens =>
  towardOven(at, { ...framed }, { x: END_EYE.x, y: END_EYE.y + aside, up });
/** From our side of the bench, over whoever is before the oven: 34 degrees
 *  round from along it and 15 down (puppet/poses/ep2-16). */
export const overThem = (at: Place, framed: Pick<Framed, "focal" | "on">) =>
  towardOven(at, framed, { x: 4.25, y: 6.05, up: 3 });
function towardOven(
  at: Place,
  { focal, on }: Pick<Framed, "focal" | "on">,
  eye: Place,
): Lens {
  const away = eye.x - at.x;
  return {
    ...{ eye, looks: "oven", focal },
    middle: {
      x: on.x - ((eye.y - at.y) * focal) / away,
      y: on.y - ((eye.up - at.up) * focal) / away,
    },
  };
}
