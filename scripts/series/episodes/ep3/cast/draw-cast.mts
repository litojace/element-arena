/**
 * The cast from every side, Shadopus, and the five shadows, as pictures.
 *   npx tsx scripts/series/episodes/ep3/cast/draw-cast.mts <folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const pictures = await page.evaluate(
      async ([module, fonts]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./cast-page")
        ).drawCast(fonts),
      [
        moduleUrl("scripts/series/episodes/ep3/cast/cast-page.ts"),
        FONT_URLS,
      ] as const,
    );
    for (const { name, url } of pictures)
      writeFileSync(
        join(
          folder,
          name + (url.startsWith("data:image/png") ? ".png" : ".jpg"),
        ),
        Buffer.from(url.split(",")[1], "base64"),
      );
  }),
);
