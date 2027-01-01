/**
 * The Mirror Garden's pictures (docs/story-scenery.md; chapter 5's
 * backdrops, docs/story/chapter-5.md on claude/story-design), painted by
 * scripts/story-paint at the Vale's frame.
 *
 * - `mirror-garden-far`, `mirror-garden`: the pale midnight sky and the
 *   Atrium's glow over the glass roof, opaque; hedges and mirrors;
 * - `mirror-garden-beam`, `-rainbow`: the light the last mirror throws, and
 *   the rainbow it lays on the hedge, one band of it gray;
 * - `mirror-garden-lantern`: a stone lantern, near;
 * - `mirror-garden-pond`, `-lilies`: the lily pond from above, opaque, and
 *   the pads nearest the eye;
 * - `mirror-garden-bank`: the same pond from its near bank;
 * - `mirror-garden-gate`: the garden's gate, the Glare a wall behind it;
 * - `mirror-garden-float-shade`, `-float-rings`, `-float-lap`: the shade and rings under whoever
 *   floats in its middle, and the clear water over their edge;
 * - `mirror-garden-hover-shade`: the shade on the water under whoever flies
 *   over it;
 * - `mirror-garden-echo-ring`: the soap-bubble ring a popped Echo leaves;
 * - `-soft`: out of focus, behind a close shot.
 */
import { GARDEN_BOXES } from "../mirror-garden-places";
import { FRAME } from "../vale-frame";
import { gardenBank } from "./mirror-garden-bank";
import { gardenGate } from "./mirror-garden-gate";
import {
  echoRing,
  floatLap,
  floatRings,
  floatShade,
  gardenPond,
  hoverShade,
  nearLilies,
} from "./mirror-garden-pond";
import {
  gardenFar,
  gardenWide,
  hedgeRainbow,
  mirrorBeam,
  nearLantern,
} from "./mirror-garden-wide";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const picture = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });

export const MIRROR_GARDEN_SET = {
  id: "mirror-garden",
  pictures: {
    "mirror-garden-far": { ...picture(FRAME, gardenFar), opaque: true },
    "mirror-garden": picture(FRAME, gardenWide),
    "mirror-garden-beam": picture(GARDEN_BOXES.beam, mirrorBeam),
    "mirror-garden-rainbow": picture(GARDEN_BOXES.rainbow, hedgeRainbow),
    "mirror-garden-lantern": picture(GARDEN_BOXES.lantern, nearLantern),
    "mirror-garden-pond": { ...picture(FRAME, gardenPond), opaque: true },
    "mirror-garden-bank": picture(FRAME, gardenBank),
    "mirror-garden-gate": picture(FRAME, gardenGate),
    "mirror-garden-float-rings": picture(GARDEN_BOXES.floatRings, floatRings),
    "mirror-garden-float-shade": picture(GARDEN_BOXES.floatRings, floatShade),
    "mirror-garden-float-lap": picture(GARDEN_BOXES.floatLap, floatLap),
    "mirror-garden-hover-shade": picture(GARDEN_BOXES.hoverShade, hoverShade),
    "mirror-garden-echo-ring": picture(GARDEN_BOXES.echoRing, echoRing),
    "mirror-garden-lilies": picture(GARDEN_BOXES.lilies, nearLilies),
  },
  soft: {
    "mirror-garden-far-soft": { from: "mirror-garden-far", blur: 14 },
    "mirror-garden-soft": { from: "mirror-garden", blur: 9 },
  },
} satisfies ScenerySet;
