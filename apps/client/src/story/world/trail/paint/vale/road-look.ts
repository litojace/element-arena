/**
 * The Vale's road, in the comic's materials (story/comic/scenery/paint/
 * vale-ground.ts): packed sand worn paler down the middle, two cart ruts,
 * grit and pebbles.
 */
import {
  clamp01,
  fbm,
  mix,
  tone,
  valueNoise,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { pebble } from "../../../../comic/scenery/paint/vale-props";
import type { RoadLook } from "../trail-road";

export const VALE_ROAD: RoadLook = {
  base: VALE.road,
  shade: VALE.soilDeep,
  wear: 10,
  at(s, x, y) {
    // Worn paler down the middle, the morning's sun on the packed sand.
    let col = mix(VALE.road, VALE.roadLit, clamp01(0.7 - Math.abs(s) * 0.8));
    for (const rut of [-0.42, 0.42]) {
      const d = Math.abs(s - rut - (fbm(x / 260, rut, 5, 2) - 0.5) * 0.12);
      if (d < 0.16) col = mix(col, VALE.roadRut, (1 - d / 0.16) ** 1.5 * 0.6);
      if (s - rut > 0.1 && s - rut < 0.2) col = tone(col, 0.08);
    }
    col = tone(col, (fbm(x / 60, y / 14, 11, 3) - 0.5) * 0.3);
    col = tone(col, (fbm(x / 9, y / 4, 12, 2) - 0.5) * 0.2);
    col = tone(col, (valueNoise(x / 1.6, y / 1.6, 13) - 0.5) * 0.22);
    col = tone(col, -clamp01(Math.abs(s) - 0.72) * 1.4);
    return col;
  },
  litter: pebble,
};
