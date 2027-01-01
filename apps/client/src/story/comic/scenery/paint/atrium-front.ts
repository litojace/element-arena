/**
 * Prismell's rainbow for the group photo before the Sun Atrium's doors
 * (chapter 5; backdrops/atrium-front.ts). The steps, the porch and the dome are
 * modeled in scripts/comic-blender/atrium_front.
 *
 * - `atrium-front-rainbow`: the rainbow over the court.
 */
import { FRAME } from "../vale-frame";
import { type Ctx } from "./brush";
import { RAINBOW, rainbowArch } from "./prism-rainbow";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

/** Over everyone, its feet on the marble at either side of them. */
const rainbow = (c: Ctx) =>
  rainbowArch(
    c,
    {
      x: 1800,
      y: 1080,
      outer: 1050,
      band: 47,
      thick: 0.96,
      feet: { from: 600, to: 800 },
    },
    (i) => RAINBOW[i],
  );

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };

export const ATRIUM_FRONT_SET = {
  id: "atrium-front",
  pictures: {
    "atrium-front-rainbow": { ...whole, paint: rainbow },
  },
} satisfies ScenerySet;
