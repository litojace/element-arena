/**
 * Maps from above of where episode 3 really stages everybody, shot by shot:
 *   npx tsx scripts/series/episodes/ep3/film/draw-ways.mts <out.svg> <first-last>…
 * for example `3-8 13-24`: one panel each.
 */
import { drawMap, stretchOf } from "../../../continuity/maps/draw-map";
import { readStaged } from "./read-staged";
import { THE_ROOF } from "./roof-ground";

const [out, ...groups] = process.argv.slice(2);
if (!out || !groups.length)
  throw new Error("Say where the map goes, and its panels: 3-8 13-24");
const all = (await readStaged()).flat();
drawMap(
  out,
  "Episode 3, as it is drawn",
  groups.map((group) => stretchOf(group, all, THE_ROOF)),
);
