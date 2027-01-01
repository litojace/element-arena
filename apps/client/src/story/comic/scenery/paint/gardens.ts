/**
 * Inkwell Gardens' painted pictures (chapter 3; docs/story-scenery.md): what
 * lies over its places, which are modeled in Blender by moonlight, each group of
 * lanterns' light a picture of its own (scripts/comic-blender/gardens_*,
 * lantern_yard, teahouse, teahouse_row, maze_lane, tea_cup):
 *
 * - `gardens-row-lamp-own`: Duskveil's lantern, set down in the Row;
 * - `gardens-yard-hung-own`, `-warm`: that lantern hung in the Yard, its
 *   flame teal and gone amber; `-crowd`: the copies along its wall;
 * - `gardens-copy-1` to `-13`: Inkpurr's copies on the roofs and hedges;
 * - `gardens-boat-wake`: the rings Tidefin's rowboat makes as it stops;
 * - `gardens-gate-dark`, `-hands`: what the Yard's gate does (gardens-gate.ts);
 * - the lights near the eye in a close shot (gardens-close.ts).
 */
import {
  COPIES,
  CROWD,
  CROWD_BOX,
  copyBox,
  copyPicture,
} from "../gardens-copies";
import { ROW_LAMP, YARD_LIGHTS } from "../gardens-lights";
import { cut } from "./cut-picture";
import { BOAT } from "./gardens-boat";
import { CLOSE } from "./gardens-close";
import { paintCopy, paintCrowd } from "./gardens-copies";
import { FINALE } from "./gardens-finale";
import { GATE_PICTURES } from "./gardens-gate";
import { WAITING } from "./gardens-waiting";
import { PROPS } from "./gardens-props";
import { setDownLantern } from "./gardens-row";
import { TOPIARY } from "./gardens-topiary";
import { hungOwn, hungWarm } from "./gardens-yard";
import { type ScenePicture, type ScenerySet } from "./scene-picture";

const copies = Object.fromEntries(
  COPIES.map((place, i): [string, ScenePicture] => {
    const { w, h } = copyBox(place);
    return [copyPicture(i), { w, h, paint: paintCopy(place) }];
  }),
);

export const GARDENS_SET = {
  id: "gardens",
  pictures: {
    "gardens-row-lamp-own": cut(ROW_LAMP.lantern, setDownLantern),
    "gardens-yard-crowd": cut(CROWD_BOX, paintCrowd(CROWD)),
    "gardens-yard-hung-own": cut(YARD_LIGHTS.lantern, hungOwn),
    "gardens-yard-hung-warm": cut(YARD_LIGHTS.lantern, hungWarm),
    ...copies,
    ...BOAT,
    ...CLOSE,
    ...PROPS,
    ...FINALE,
    ...GATE_PICTURES,
    ...WAITING,
    ...TOPIARY,
  },
  soft: {},
} satisfies ScenerySet;
