/**
 * Maps from above of where the film really stages everybody, shot by shot, to
 * scale: their places at the first and last frame, and the camera's.
 *   npx tsx scripts/series/episodes/ep2/plan/draw-ways.mts <out.svg> <first-last>…
 * for example `21-26 27-34`: one panel each.
 */
import { drawMap, stretchOf } from "../../../continuity/maps/draw-map";
import { readStaged } from "../film/read-staged";
import { KITCHEN } from "./kitchen-ground";

const [out, ...groups] = process.argv.slice(2);
if (!out || !groups.length)
  throw new Error("Say where the map goes, and its panels: 21-26 27-34");
const all = (await readStaged(0, Infinity)).flat();
drawMap(
  out,
  "Episode 2, as it is drawn",
  groups.map((group) => stretchOf(group, all, KITCHEN)),
);
