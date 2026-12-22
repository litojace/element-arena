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
 * - `gardens-row-far`, `gardens-row`, `-lit`: Teahouse Row's sky, the street
 *   and its houses, their windows and lanterns lit;
 * - `gardens-row-strays`: what the copies have moved there;
 * - `gardens-teahouse`: inside the teahouse, its one lamp burning, opaque;
 * - `gardens-yard-far`, `gardens-yard`: the sky over the Lantern Yard, and
 *   the yard, unlit; `-posts`, `-hung`: its four lanterns' light, Duskveil's
 *   lantern's; `-hung-own`, `-hung-warm`: that lantern, its flame teal and
 *   gone amber; `-crowd`: the copies along its wall;
 * - `gardens-copy-1` to `-13`: Inkpurr's copies on the roofs and hedges;
 * - `gardens-boat-far`, `-near`: Tidefin's rowboat, its two sides;
 * - `-soft`: out of focus, behind a close shot.
 */
import { FRAME } from "../vale-frame";
import {
  COPIES,
  CROWD,
  CROWD_BOX,
  copyBox,
  copyPicture,
} from "../gardens-copies";
import {
  ROW_LIGHTS,
  ROW_STRAYS,
  WIDE_LIGHTS,
  YARD_LIGHTS,
} from "../gardens-lights";
import { cut } from "./cut-picture";
import { BOAT } from "./gardens-boat";
import { paintCopy, paintCrowd } from "./gardens-copies";
import { rowFar, rowLit, rowStrays, rowUnlit } from "./gardens-row";
import { teahouseRoom } from "./gardens-teahouse";
import { wideFar, wideLit, wideUnlit } from "./gardens-wide";
import { hungOwn, hungWarm, yardFar, yardLit, yardUnlit } from "./gardens-yard";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const whole = (paint: ScenePicture["paint"]): ScenePicture => ({
  w: FRAME.w,
  h: FRAME.h,
  scale: DEN_SCALE,
  paint,
});

const copies = Object.fromEntries(
  COPIES.map((place, i): [string, ScenePicture] => {
    const { w, h } = copyBox(place);
    return [copyPicture(i), { w, h, paint: paintCopy(place) }];
  }),
);

export const GARDENS_SET = {
  id: "gardens",
  pictures: {
    "gardens-far": { ...whole(wideFar), opaque: true },
    "gardens-wide": whole(wideUnlit),
    "gardens-wide-near": cut(WIDE_LIGHTS.near, wideLit("near")),
    "gardens-wide-middle": cut(WIDE_LIGHTS.middle, wideLit("middle")),
    "gardens-wide-last": cut(WIDE_LIGHTS.far, wideLit("far")),
    "gardens-row-far": { ...whole(rowFar), opaque: true },
    "gardens-row": whole(rowUnlit),
    "gardens-row-strays": cut(ROW_STRAYS, rowStrays),
    "gardens-row-lit": cut(ROW_LIGHTS, rowLit),
    "gardens-teahouse": { ...whole(teahouseRoom), opaque: true },
    "gardens-yard-far": { ...whole(yardFar), opaque: true },
    "gardens-yard": whole(yardUnlit),
    "gardens-yard-crowd": cut(CROWD_BOX, paintCrowd(CROWD)),
    "gardens-yard-posts": cut(YARD_LIGHTS.posts, yardLit("posts")),
    "gardens-yard-hung": cut(YARD_LIGHTS.hung, yardLit("hung")),
    "gardens-yard-hung-own": cut(YARD_LIGHTS.lantern, hungOwn),
    "gardens-yard-hung-warm": cut(YARD_LIGHTS.lantern, hungWarm),
    ...copies,
    ...BOAT,
  },
  soft: {
    "gardens-far-soft": { from: "gardens-far", blur: 14 },
    "gardens-row-far-soft": { from: "gardens-row-far", blur: 14 },
    "gardens-row-soft": { from: "gardens-row", blur: 9 },
    "gardens-teahouse-soft": { from: "gardens-teahouse", blur: 9 },
    "gardens-wide-soft": { from: "gardens-wide", blur: 9 },
  },
} satisfies ScenerySet;
