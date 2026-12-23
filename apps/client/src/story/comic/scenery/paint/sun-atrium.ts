/**
 * The Sun Atrium's pictures (docs/story-scenery.md; chapter 5's backdrop,
 * docs/story/chapter-5.md on claude/story-design), painted by
 * scripts/story-paint at the Vale's frame.
 *
 * - `sun-atrium`: the hall from its doors in full color, opaque;
 * - `sun-atrium-glare`: Prismell's shine over it, which fades away;
 * - `sun-atrium-white-window`: that light gone into the glass;
 * - `sun-atrium-arch`: the rainbow it throws, white with one gray stripe;
 *   `sun-atrium-colors`: the other six colors, over it;
 * - `sun-atrium-door`: the bronze door's edge, near;
 * - `sun-atrium-white`: over everybody, while nobody can see a thing;
 *   `light-shape`: what they see of Prismell; `toasted-yuzu`: a present;
 * - `-soft`: out of focus, behind a close shot.
 */
import { ATRIUM_BOXES } from "../sun-atrium-places";
import { FRAME } from "../vale-frame";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { atriumGlare, atriumHall, nearDoor } from "./sun-atrium-hall";
import { LIGHT_SHAPE, lightShape, whiteOut } from "./sun-atrium-light";
import { archColors, whiteArch, whiteWindow } from "./sun-atrium-rainbow";
import { YUZU, toastedYuzu } from "./toasted-yuzu";

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
/** Nothing but soft light: a quarter of the pixels hold it. */
const light = { ...whole, scale: DEN_SCALE / 4 };
export const SUN_ATRIUM_SET = {
  id: "sun-atrium",
  pictures: {
    "sun-atrium": { ...whole, opaque: true, paint: atriumHall },
    "sun-atrium-glare": { ...light, paint: atriumGlare },
    "sun-atrium-white": { ...light, paint: whiteOut },
    "light-shape": { ...LIGHT_SHAPE, scale: DEN_SCALE / 2, paint: lightShape },
    "toasted-yuzu": { ...YUZU, scale: DEN_SCALE, paint: toastedYuzu },
    "sun-atrium-white-window": {
      w: ATRIUM_BOXES.window.w,
      h: ATRIUM_BOXES.window.h,
      scale: DEN_SCALE / 2,
      paint: whiteWindow,
    },
    "sun-atrium-arch": { ...whole, paint: whiteArch },
    "sun-atrium-colors": { ...whole, paint: archColors },
    "sun-atrium-door": {
      w: ATRIUM_BOXES.door.w,
      h: ATRIUM_BOXES.door.h,
      scale: DEN_SCALE,
      paint: nearDoor,
    },
  },
  soft: { "sun-atrium-soft": { from: "sun-atrium", blur: 9 } },
} satisfies ScenerySet;
