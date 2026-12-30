/**
 * Maps from above of where episode 4's stills stage everybody:
 *   npx tsx scripts/series/episodes/ep4/cuts/draw-ways.mts <out.svg> <first-last>…
 * for example `04-13 15-28`: one panel each.
 */
import { drawMap, stretchOf } from "../../../continuity/maps/draw-map";
import { LAKE } from "./lake-ground";
import { readStills } from "./read-stills";

const [out, ...groups] = process.argv.slice(2);
if (!out || !groups.length)
  throw new Error("Say where the map goes, and its panels: 04-13 15-28");
const all = (await readStills()).flat();
drawMap(
  out,
  "Episode 4, the stills",
  groups.map((group) => stretchOf(group, all, LAKE)),
);
