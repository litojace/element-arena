/**
 * One full-size picture of each staged shot, three at a time:
 *   npx tsx scripts/series/episodes/ep4/shots/draw-stills.mts <folder> [shot…]
 * A shot is its two digits, and its moment's letter if it has one: 04, 04b.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const AT_ONCE = 3;
const [folder, ...asked] = process.argv.slice(2);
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
/** One page draws one shot after another: the lake is painted once in it. */
const drawAll = (shots: string[]) =>
  withFilmPage(async (page) => {
    for (let shot = shots.shift(); shot; shot = shots.shift()) {
      const url = await page.evaluate(
        async ({ module, fonts, shot }) =>
          (
            (await import(
              /* @vite-ignore */ module
            )) as typeof import("./stills-page")
          ).drawStill(fonts, shot),
        { module, fonts: FONT_URLS, shot },
      );
      const file = join(folder, `${shot}.jpg`);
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
