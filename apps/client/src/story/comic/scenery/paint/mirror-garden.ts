/**
 * What lies over the Mirror Garden (docs/story-scenery.md), painted by
 * scripts/story-paint at the Vale's frame. The garden itself is modeled
 * (scripts/comic-blender/mirror_garden).
 *
 * - `mirror-garden-beam`, `-rainbow`: the light the last mirror throws, and
 *   the rainbow it lays on the hedge, one band of it gray;
 * - `mirror-garden-float-shade`, `-float-rings`, `-float-lap`: the shade and
 *   rings under whoever floats in its middle, and the clear water over
 *   their edge;
 * - `mirror-garden-hover-shade`: the shade on the water under whoever flies
 *   over it;
 * - `mirror-garden-echo-ring`: the soap-bubble ring a popped Echo leaves.
 */
import { GARDEN_BOXES } from "../mirror-garden-places";
import {
  echoRing,
  floatLap,
  floatRings,
  floatShade,
  hoverShade,
} from "./mirror-garden-pond";
import { hedgeRainbow, mirrorBeam } from "./mirror-garden-wide";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const picture = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });

export const MIRROR_GARDEN_SET = {
  id: "mirror-garden",
  pictures: {
    "mirror-garden-beam": picture(GARDEN_BOXES.beam, mirrorBeam),
    "mirror-garden-rainbow": picture(GARDEN_BOXES.rainbow, hedgeRainbow),
    "mirror-garden-float-rings": picture(GARDEN_BOXES.floatRings, floatRings),
    "mirror-garden-float-shade": picture(GARDEN_BOXES.floatRings, floatShade),
    "mirror-garden-float-lap": picture(GARDEN_BOXES.floatLap, floatLap),
    "mirror-garden-hover-shade": picture(GARDEN_BOXES.hoverShade, hoverShade),
    "mirror-garden-echo-ring": picture(GARDEN_BOXES.echoRing, echoRing),
  },
} satisfies ScenerySet;
