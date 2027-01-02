/**
 * What is painted over the Sun Atrium's hall (docs/story-scenery.md; chapter
 * 5's backdrop), by scripts/story-paint at the Vale's frame. The hall and its
 * door are modeled in scripts/comic-blender/sun_atrium.
 *
 * - `sun-atrium-glare`: Prismell's shine over it, which fades away;
 * - `sun-atrium-white-window`: that light gone into the glass;
 * - `sun-atrium-arch`: the rainbow it throws, white with one gray stripe;
 *   `sun-atrium-colors`: the other six colors, over it;
 * - `sun-atrium-white`: over everybody, while nobody can see a thing;
 *   `light-shape`: what they see of Prismell; `toasted-yuzu`: a present.
 */
import { ATRIUM_BOXES } from "../sun-atrium-places";
import { FRAME } from "../vale-frame";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { atriumGlare } from "./sun-atrium-hall";
import { LIGHT_SHAPE, lightShape, whiteOut } from "./sun-atrium-light";
import { archColors, whiteArch, whiteWindow } from "./sun-atrium-rainbow";
import { YUZU, toastedYuzu } from "./toasted-yuzu";

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
/** Nothing but soft light: a quarter of the pixels hold it. */
const light = { ...whole, scale: DEN_SCALE / 4 };

export const SUN_ATRIUM_SET = {
  id: "sun-atrium",
  pictures: {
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
  },
} satisfies ScenerySet;
