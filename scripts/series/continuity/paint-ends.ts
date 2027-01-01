/** Paints the first and the last frame of each shot of a film, to look at every
 *  cut without filming the shots: <folder>/<shot>-start.jpg and -end.jpg. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "../engine/scene";
import { eachShot } from "./each-shot";
import type { FilmShot } from "./film-shot";

/** What swings comes to rest on the way to the last frame. */
const LEAD = 0.4;

export async function paintEnds(folder: string, shots: readonly FilmShot[]) {
  mkdirSync(folder, { recursive: true });
  await eachShot(shots, async ({ name, lasts }, opened) => {
    const [start, , end] = await opened.frames([
      0,
      Math.max(0, lasts - LEAD),
      lasts - 1 / FPS,
    ]);
    for (const [at, url] of Object.entries({ start, end }))
      writeFileSync(
        join(folder, `${name}-${at}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  });
}
