/**
 * Inkwell Gardens' pictures (docs/story-scenery.md; chapter 3's backdrops,
 * docs/story/chapter-3.md on claude/story-design), painted by
 * scripts/story-paint as the Vale's are, at the same frame. It is always
 * night here: each view is painted by moonlight with its lanterns out, and
 * each group of lanterns is a picture of only what its light adds
 * (night.ts), laid over the unlit one, so it can fade in and catch.
 *
 * - `gardens-far`: the night sky, the crescent moon, the far hills, opaque;
 * - `gardens-wide`: the whole garden from the water, unlit;
 * - `gardens-wide-near`, `-middle`, `-last`: its lanterns by the water, half
 *   way up, at the Lantern Yard;
 * - `-soft`: out of focus, behind a close shot.
 */
import { FRAME } from "../vale-frame";
import { wideFar, wideLit, wideUnlit } from "./gardens-wide";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const whole = (paint: ScenePicture["paint"]): ScenePicture => ({
  w: FRAME.w,
  h: FRAME.h,
  scale: DEN_SCALE,
  paint,
});

export const GARDENS_SET = {
  id: "gardens",
  pictures: {
    "gardens-far": { ...whole(wideFar), opaque: true },
    "gardens-wide": whole(wideUnlit),
    "gardens-wide-near": whole(wideLit("near")),
    "gardens-wide-middle": whole(wideLit("middle")),
    "gardens-wide-last": whole(wideLit("far")),
  },
  soft: {
    "gardens-far-soft": { from: "gardens-far", blur: 14 },
    "gardens-wide-soft": { from: "gardens-wide", blur: 9 },
  },
} satisfies ScenerySet;
