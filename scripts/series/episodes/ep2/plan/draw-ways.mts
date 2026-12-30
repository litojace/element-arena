/**
 * Maps from above of where the film really stages everybody, shot by shot, to
 * scale: their places at the first and last frame, and the camera's.
 *   npx tsx scripts/series/episodes/ep2/plan/draw-ways.mts <out.svg> <first-last>…
 * for example `21-26 27-33`: one panel each.
 */
import { writeFileSync } from "node:fs";
import { readStaged } from "../film/read-staged";
import { numberFrom } from "./shots";
import { legend, panel } from "./ways-map";

const [out, ...groups] = process.argv.slice(2);
if (!out || !groups.length)
  throw new Error("Say where the map goes, and its panels: 21-26 27-33");
const WIDE = 1600,
  HEAD = 40;

const panels = [];
let down = 120;
for (const group of groups) {
  const [from, to = from] = group.split("-").map(numberFrom),
    shots = (await readStaged(from, to)).flat(),
    drawn = panel(shots, WIDE, down + HEAD);
  panels.push(
    `<text x="14" y="${down + 28}" font-size="24" font-weight="700">${group.includes("-") ? "Shots" : "Shot"} ${group.replace("-", " to ")}</text>${drawn.svg}`,
  );
  down += drawn.tall + HEAD;
}
writeFileSync(
  out,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE} ${Math.ceil(down)}" width="${WIDE}" height="${Math.ceil(down)}" font-family="Archivo, Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="14" y="34" font-size="24" font-weight="700">Episode 2, as it is drawn: who stands where, measured in the film's code</text><text x="14" y="66" font-size="19">${legend()}<tspan fill="#2a4a8a">◄ camera (on the edge if it is farther off)</tspan></text><text x="14" y="98" font-size="19" fill="#555">Numbers are shots, 1 on the grid is a champion's height. Dotted: over a cut, nobody sees it on its way. Below each map a line a shot: ring = its first frame, dot = its last.</text>${panels.join("")}</svg>\n`,
);
console.log(`${out}: ${groups.length} panels`);
