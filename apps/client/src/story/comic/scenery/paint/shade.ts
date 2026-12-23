/**
 * The Shade's pictures (docs/story-scenery.md; chapter 5's backdrop,
 * docs/story/chapter-5.md on claude/story-design), painted by
 * scripts/story-paint at the Vale's frame: the one dim corner in town.
 *
 * - `shade-far`: the bright garden outside and the Atrium's glare, opaque;
 * - `shade`: the vine pergola over it, hammocks, an old bench;
 * - `-soft`: out of focus, behind a close shot.
 */
import { FRAME } from "../vale-frame";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { shadeFar, shadeUnder } from "./shade-pergola";

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
export const SHADE_SET = {
  id: "shade",
  pictures: {
    "shade-far": { ...whole, opaque: true, paint: shadeFar },
    shade: { ...whole, paint: shadeUnder },
  },
  soft: {
    "shade-far-soft": { from: "shade-far", blur: 14 },
    "shade-soft": { from: "shade", blur: 9 },
  },
} satisfies ScenerySet;
