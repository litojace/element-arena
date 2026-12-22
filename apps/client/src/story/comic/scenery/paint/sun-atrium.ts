/**
 * The Sun Atrium's pictures (docs/story-scenery.md; chapter 5's backdrop,
 * docs/story/chapter-5.md on claude/story-design), painted by
 * scripts/story-paint at the Vale's frame.
 *
 * - `sun-atrium`: the hall from its doors in full color, opaque;
 * - `sun-atrium-glare`: Prismell's shine over it, which fades away;
 * - `sun-atrium-gray`: the gray rainbow across the floor; `-air`: the same
 *   light in the air, thin, for in front of the cast;
 * - `sun-atrium-door`: the bronze door's edge, near;
 * - `-soft`: out of focus, behind a close shot.
 */
import { ATRIUM_BOXES } from "../sun-atrium-places";
import { FRAME } from "../vale-frame";
import { cropped } from "./crop";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import {
  atriumGlare,
  atriumHall,
  grayRainbow,
  grayRainbowAir,
  nearDoor,
} from "./sun-atrium-hall";

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
/** Nothing but soft light: a quarter of the pixels hold it. */
const light = { ...whole, scale: DEN_SCALE / 4 };
export const SUN_ATRIUM_SET = {
  id: "sun-atrium",
  pictures: {
    "sun-atrium": { ...whole, opaque: true, paint: atriumHall },
    "sun-atrium-glare": { ...light, paint: atriumGlare },
    "sun-atrium-gray": cropped(ATRIUM_BOXES.gray, grayRainbow),
    "sun-atrium-gray-air": { ...light, paint: grayRainbowAir },
    "sun-atrium-door": {
      w: ATRIUM_BOXES.door.w,
      h: ATRIUM_BOXES.door.h,
      scale: DEN_SCALE,
      paint: nearDoor,
    },
  },
  soft: { "sun-atrium-soft": { from: "sun-atrium", blur: 9 } },
} satisfies ScenerySet;
