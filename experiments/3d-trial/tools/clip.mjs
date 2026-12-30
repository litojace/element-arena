// HERO=a or HERO=b for an earlier version, VIEW=usual for the game's higher camera.
// Films a chat and a short fight, one drawn frame at a time, so it runs at full speed whatever this machine can do.
//   node tools/clip.mjs <out folder> <part> <parts>    (each part draws its own stretch; then ffmpeg joins them, with tools/clip-sound.mjs)
import { mkdir, writeFile } from "node:fs/promises";
import { LONG, openFilm, play } from "./film.mjs";

const [, , out, part, parts] = process.argv,
  FPS = 30;
await mkdir(out, { recursive: true });
const film = await openFilm(),
  { page } = film;
const frames = Math.round(LONG * FPS),
  first = Math.floor((frames * part) / parts),
  end = Math.floor((frames * (+part + 1)) / parts);
for (let f = 0; f < end; f++) {
  await play(page, f / FPS, (f + 1) / FPS);
  if (f < first) continue;
  await page.evaluate(() => window.trial.draw());
  await writeFile(`${out}/${String(f).padStart(4, "0")}.jpg`, await page.screenshot({ type: "jpeg", quality: 93 }));
}
await film.close();
