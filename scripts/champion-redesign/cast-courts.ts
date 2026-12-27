// The whole cast at battle size on real courts: a crop of each champion's own
// frame from a film of the running game (scripts/ult-video with REDESIGN=sketch,
// SHOTS=1, SEQUENCE=down,left GAP=.3), the pixels a phone shows.
//   npx tsx scripts/champion-redesign/cast-courts.ts <out.png> <filmDir> <court=Name,court=Name>
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { saveSheet } from "./sheet";

/** Walking toward the player, then to the left, by film frame. */
const FRAMES = ["0016", "0026"];
const [, , out, films, list] = process.argv;
const courts = list.split(",").map((court) => court.split("="));

const FILM = { width: 1688, height: 780 };
const CROP = { width: 140, height: 150 };
/** Pixels of the health bar's green a row needs, to be the bar. */
const BAR = 80;
const ffmpeg = (file: string, ...args: string[]) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, ...args, "-"], {
    maxBuffer: 64 * 1024 * 1024,
  });

/** The crop under the player's green health bar, wherever the camera went. */
function fighterAt(file: string) {
  const rgb = ffmpeg(file, "-f", "rawvideo", "-pix_fmt", "rgb24");
  for (let y = 0; y < FILM.height; y++) {
    const green: number[] = [];
    for (let x = 0; x < FILM.width; x++) {
      const [r, g, b] = rgb.subarray((y * FILM.width + x) * 3);
      if (r < 110 && g > 190 && b > 80 && b < 160) green.push(x);
    }
    if (green.length >= BAR)
      return {
        x: Math.round((green[0] + green.at(-1)! - CROP.width) / 2),
        y: y + 20,
      };
  }
  throw new Error(`No health bar found in ${file}`);
}
const crop = (court: string, id: CharacterId, frame: string) => {
  const file = join(films, court, `${id}-frames`, `${frame}.png`);
  const { x, y } = fighterAt(file);
  const cut = `crop=${CROP.width}:${CROP.height}:${x}:${y}`;
  return `<img src="data:image/png;base64,${ffmpeg(file, "-vf", cut, "-c:v", "png", "-f", "image2pipe").toString("base64")}">`;
};
const grid = ([court, name]: string[]) =>
  `<h2>${name}</h2><div class="court">${(
    Object.keys(CHARACTERS) as CharacterId[]
  )
    .map(
      (id) =>
        `<figure>${FRAMES.map((frame) => crop(court, id, frame)).join("")}<b>${CHARACTERS[id].name}</b></figure>`,
    )
    .join("")}</div>`;
await saveSheet(
  out,
  `<h1>Champions 2.0 at battle size</h1><p>Cut from the running game at 844 × 390, a phone in landscape, every pixel as the phone draws it. Front and side.</p>${courts.map(grid).join("")}`,
  `.court{display:grid;grid-template-columns:repeat(6,280px);gap:8px}figure{display:flex;flex-wrap:wrap;background:#141414}figure b{width:100%;text-align:center;color:#efe6d2;font-size:15px;padding:3px 0}`,
);
