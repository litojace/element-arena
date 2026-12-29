/** The empty lake's pictures: every place, by dusk, by night and in the
 *  morning. */
import type { Lens } from "../../ep2/kitchen/lens";
import { FRAME } from "../../../engine/camera";
import { DUSK, MORNING, NIGHT, type Hour } from "./hours";

/** Our eye is so far before what it looks at: far, so that nobody near by is
 *  drawn much larger than who stands behind. */
const EYE_Y = 12;
/** From the front: `at` in the middle, `wide` units across at depth `y`, the
 *  feet there at `feet` in the picture, seen from `down` degrees above. */
export const facing = (
  at: number,
  wide: number,
  { y = 0, feet = 1080, down = 5 } = {},
): Lens => {
  const size = FRAME.width / wide,
    // (Aimed at the middle of a champion.)
    up = 0.5 + (EYE_Y - y) * Math.tan((down * Math.PI) / 180);
  return {
    ...{ eye: { x: at, y: EYE_Y, up }, looks: "wall" },
    focal: size * (EYE_Y - y),
    middle: { x: FRAME.width / 2, y: feet - size * up },
  };
};
export interface View {
  name: string;
  lens: Lens;
  hour: Hour;
  frames?: number;
}
const whole = (hour: Hour, name: string): View => ({
  ...{ name, hour, frames: 5 },
  lens: {
    ...facing(5.6, 4.3, { feet: 1180, down: 5 }),
    middle: { x: 2700, y: facing(5.6, 4.3, { feet: 1180, down: 5 }).middle.y },
  },
});
export const VIEWS: readonly View[] = [
  {
    name: "dusk",
    hour: DUSK,
    lens: facing(11.9, 5.4, { feet: 1200, down: 7 }),
  },
  {
    name: "night",
    hour: NIGHT,
    lens: facing(11.9, 5.4, { feet: 1200, down: 7 }),
  },
  {
    name: "morning",
    hour: MORNING,
    lens: facing(13.4, 4.4, { feet: 1200, down: 7 }),
  },
  {
    name: "shore",
    hour: DUSK,
    lens: facing(-1.1, 4.6, { feet: 1180, down: 6 }),
  },
  { name: "door", hour: DUSK, lens: facing(14, 2.2, { y: -1.6, feet: 1120 }) },
  whole(DUSK, "whole-dusk"),
  whole(NIGHT, "whole-night"),
];
