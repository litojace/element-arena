/**
 * The empty roof, in every light of the film (views.ts).
 *   npx tsx scripts/series/episodes/ep3/roof/draw-roof.mts <folder> [views]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { VIEWS } from "./views";

const [folder, ...names] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const VIEW_NAMES = VIEWS.map(({ name }) => name);
type Drawn = { name: string; url: string }[];
/** Two pages at once: each paints the roof, then takes every other view. */
const PAGES = 2;
const asked = VIEW_NAMES.filter((it) => !names.length || names.includes(it));
if (!asked.length) throw new Error(`No view called ${names.join(", ")}`);
const draw = (some: readonly string[]) =>
  withFilmPage(async (page) => {
    const pictures: Drawn = await page.evaluate(
      async ([module, fonts, which]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./roof-page")
        ).drawEmptyRoof(fonts, which),
      [
        moduleUrl("scripts/series/episodes/ep3/roof/roof-page.ts"),
        FONT_URLS,
        some,
      ] as const,
    );
    for (const { name, url } of pictures)
      writeFileSync(
        join(folder, `${name}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  });
await withServer(() =>
  Promise.all(
    Array.from({ length: Math.min(PAGES, asked.length) }, (_, page) =>
      draw(asked.filter((_name, i) => i % PAGES === page)),
    ),
  ),
);
