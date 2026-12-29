/**
 * One full-size picture of each staged shot, three at a time:
 *   npx tsx scripts/series/episodes/ep4/shots/draw-stills.mts <folder> [shot…]
 * With --no-scarf the scarves are off, to see where each arm grows from: 04-no-scarf.jpg.
 * A shot is its two digits, and its moment's letter if it has one: 04, 04b.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const AT_ONCE = 3;
/** The first shot of a page also paints the lake, about 40 s. */
const LONGEST_S = 150;
const NO_SCARF = "--no-scarf";
const noScarf = process.argv.includes(NO_SCARF);
const [folder, ...asked] = process.argv
  .slice(2)
  .filter((it) => it !== NO_SCARF);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const module = moduleUrl("scripts/series/episodes/ep4/shots/stills-page.ts");
const staged = () =>
  withFilmPage((page) =>
    page.evaluate(
      async (module) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./stills-page")
        ).stagedShots(),
      module,
    ),
  );
/** A page that has died never answers: say which shot it was at. */
async function inTime<T>(shot: string, drawn: Promise<T>): Promise<T> {
  let late: NodeJS.Timeout | undefined;
  const tooLong = new Promise<never>((_, reject) => {
    late = setTimeout(
      () => reject(new Error(`Shot ${shot}: no picture in ${LONGEST_S} s`)),
      LONGEST_S * 1000,
    );
  });
  try {
    return await Promise.race([drawn, tooLong]);
  } finally {
    clearTimeout(late);
  }
}
/** One page draws one shot after another: the lake is painted once in it. */
const drawAll = (shots: string[]) =>
  withFilmPage(async (page) => {
    for (let shot = shots.shift(); shot; shot = shots.shift()) {
      const url = await inTime(
        shot,
        page.evaluate(
          async ({ module, fonts, shot, noScarf }) =>
            (
              (await import(
                /* @vite-ignore */ module
              )) as typeof import("./stills-page")
            ).drawStill(fonts, shot, { noScarf }),
          { module, fonts: FONT_URLS, shot, noScarf },
        ),
      );
      const file = join(folder, `${shot}${noScarf ? "-no-scarf" : ""}.jpg`);
      writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      console.log(file);
    }
  });
await withServer(async () => {
  const shots = asked.length ? asked : await staged();
  await Promise.all(
    Array.from({ length: Math.min(AT_ONCE, shots.length) }, () =>
      drawAll(shots),
    ),
  );
});
