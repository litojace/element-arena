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
 * - `gardens-boat-far`, `-near`, `-wake`: Tidefin's rowboat, its two sides
 *   and the rings it makes as it stops;
 * - `gardens-lane`: down in the maze (gardens-maze-lane.ts);
 * - `gardens-gate`, `-dark`, `-hands`: the Yard's gate (gardens-gate.ts);
 * - `gardens-row-window`, `gardens-doorway-lit`: Wick's lamp, lit;
 * - what stands near the eye in a close shot (gardens-close.ts);
 * - `-soft`: out of focus, behind a close shot.
 */
import type { SceneBox } from "../../backdrops/backdrop";
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import {
  COPIES,
  CROWD,
  CROWD_BOX,
  copyBox,
  copyPicture,
} from "../gardens-copies";
import {
  DOORWAY_LIGHT,
  ROW_LAMP,
  ROW_LIGHTS,
  ROW_STRAYS,
  ROW_WINDOW,
  WIDE_LIGHTS,
  YARD_LIGHTS,
} from "../gardens-lights";
import { BOAT } from "./gardens-boat";
import { CLOSE } from "./gardens-close";
import { paintCopy, paintCrowd } from "./gardens-copies";
import { FINALE } from "./gardens-finale";
import { LANE } from "./gardens-maze-lane";
import { GATE_PICTURES } from "./gardens-gate";
import { WAITING } from "./gardens-waiting";
import { PROPS } from "./gardens-props";
import {
  rowFar,
  rowLit,
  rowSetDown,
  rowStrays,
  rowUnlit,
  rowWindow,
  setDownLantern,
} from "./gardens-row";
import { teahouseRoom } from "./gardens-teahouse";
import { TOPIARY } from "./gardens-topiary";
import { doorwayLit, doorwayUnlit, workshopWall } from "./gardens-walls";
import { wideFar, wideLit, wideUnlit } from "./gardens-wide";
import { hungOwn, hungWarm, yardFar, yardLit, yardUnlit } from "./gardens-yard";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const whole = (paint: ScenePicture["paint"]): ScenePicture => ({
  w: FRAME.w,
  h: FRAME.h,
  scale: DEN_SCALE,
  paint,
});

/** What `paint` draws in the frame, cut to `box`. */
const cut = (box: SceneBox, paint: ScenePicture["paint"]): ScenePicture => ({
  w: box.w,
  h: box.h,
  scale: DEN_SCALE,
  paint: (c) => {
    c.save();
    c.translate(-box.x, -box.y);
    paint(c);
    c.restore();
    refuseCutLight(c, box);
  },
});

/** Light that runs past its box would end in a straight line: say where. */
function refuseCutLight(c: Ctx, box: SceneBox) {
  const { width: w, height: h } = c.canvas;
  const edges: [string, boolean, number, number, number, number][] = [
    ["left", box.x > 0, 0, 0, 1, h],
    ["right", box.x + box.w < FRAME.w, w - 1, 0, 1, h],
    ["top", box.y > 0, 0, 0, w, 1],
    ["bottom", box.y + box.h < FRAME.h, 0, h - 1, w, 1],
  ];
  for (const [side, inside, x, y, ew, eh] of edges) {
    if (!inside) continue;
    const { data } = c.getImageData(x, y, ew, eh);
    for (let i = 3; i < data.length; i += 4)
      if (data[i] > 4)
        throw new Error(
          `gardens: light runs past the ${side} of its box ${JSON.stringify(box)}`,
        );
  }
}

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
    "gardens-row-window": cut(ROW_WINDOW, rowWindow),
    "gardens-row-lamp": cut(ROW_LAMP.light, rowSetDown),
    "gardens-row-lamp-own": cut(ROW_LAMP.lantern, setDownLantern),
    "gardens-doorway": { ...whole(doorwayUnlit), opaque: true },
    "gardens-doorway-lit": cut(DOORWAY_LIGHT, doorwayLit),
    "gardens-workshop": { ...whole(workshopWall), opaque: true },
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
    ...CLOSE,
    ...PROPS,
    ...FINALE,
    ...GATE_PICTURES,
    ...WAITING,
    ...LANE,
    ...TOPIARY,
  },
  soft: {
    "gardens-far-soft": { from: "gardens-far", blur: 14 },
    "gardens-teahouse-soft": { from: "gardens-teahouse", blur: 9 },
    "gardens-wide-soft": { from: "gardens-wide", blur: 9 },
  },
} satisfies ScenerySet;
