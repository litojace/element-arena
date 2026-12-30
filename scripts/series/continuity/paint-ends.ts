/** Paints the first and the last frame of each shot of a film, to look at every
 *  cut without filming the shots: <folder>/<shot>-start.jpg and -end.jpg. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "../engine/scene";
import { withFilmPage, withServer } from "../page";

export type FilmPage = Parameters<Parameters<typeof withFilmPage>[0]>[0];
export interface Lasting {
  name: string;
  /** In seconds. */
  lasts: number;
}
const PAGES = 2,
  /** What swings comes to rest on the way to the last frame. */
  LEAD = 0.4;

/** `pictures`: that shot at those times, as data URLs, painted in that page.
 *  It has a page to itself: one that went on through them all would fill up. */
export async function paintEnds<S extends Lasting>(
  folder: string,
  shots: readonly S[],
  pictures: (page: FilmPage, shot: S, times: number[]) => Promise<string[]>,
) {
  mkdirSync(folder, { recursive: true });
  const queue = [...shots],
    failed: string[] = [];
  async function paint(shot: S) {
    const { name, lasts } = shot,
      times = [0, Math.max(0, lasts - LEAD), lasts - 1 / FPS],
      [start, , end] = await withFilmPage(async (page) => {
        // (A page that dies never answers.)
        const dies = new Promise<never>((_, reject) =>
          page.on("crash", () => reject(new Error("its page crashed"))),
        );
        return Promise.race([pictures(page, shot, times), dies]);
      });
    for (const [at, url] of Object.entries({ start, end }))
      writeFileSync(
        join(folder, `${name}-${at}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  }
  async function paintAll() {
    for (let shot = queue.shift(); shot; shot = queue.shift()) {
      const { name } = shot;
      await paint(shot).catch((error: unknown) => {
        failed.push(`shot ${name}: ${String(error).split("\n")[0]}`);
      });
    }
  }
  await withServer(() => Promise.all(Array.from({ length: PAGES }, paintAll)));
  for (const it of failed) console.error(it);
  console.log(`${shots.length - failed.length} of ${shots.length} shots`);
  if (failed.length) process.exitCode = 1;
}
